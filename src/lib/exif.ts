/**
 * Pure-TS metadata stripper for JPEG, PNG, and WebP.
 * Removes EXIF/GPS, XMP, IPTC, and comment chunks before storing uploads in R2.
 */

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
const PNG_STRIP = new Set(['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME'])

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(total)
  let off = 0
  for (const p of parts) {
    out.set(p, off)
    off += p.length
  }
  return out
}

function stripJpeg(data: Uint8Array): Uint8Array {
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) return data
  const out: Uint8Array[] = [data.subarray(0, 2)]
  let i = 2
  while (i < data.length) {
    if (data[i] !== 0xff) break
    while (i < data.length && data[i] === 0xff) i++
    if (i >= data.length) break
    const marker = data[i]!
    i++

    // Standalone markers without length
    if (marker === 0xd9) {
      out.push(new Uint8Array([0xff, 0xd9]))
      break
    }
    if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd8) || marker === 0x01) {
      out.push(new Uint8Array([0xff, marker]))
      continue
    }

    // Start of Scan: copy remaining entropy-coded data verbatim
    if (marker === 0xda) {
      out.push(new Uint8Array([0xff, marker]))
      out.push(data.subarray(i))
      break
    }

    if (i + 2 > data.length) break
    const len = (data[i]! << 8) | data[i + 1]!
    if (len < 2 || i + len > data.length) break

    const segEnd = i + len
    const isComment = marker === 0xfe
    const isMetaApp = marker === 0xe1 || (marker >= 0xe3 && marker <= 0xef)
    const isNonIccApp2 =
      marker === 0xe2 &&
      !(
        len >= 14 &&
        String.fromCharCode(...data.subarray(i + 2, i + 14)) === 'ICC_PROFILE\0'
      )

    if (!isComment && !isMetaApp && !isNonIccApp2) {
      out.push(new Uint8Array([0xff, marker]))
      out.push(data.subarray(i, segEnd))
    }
    i = segEnd
  }
  return concat(out)
}

function stripPng(data: Uint8Array): Uint8Array {
  if (data.length < 8) return data
  for (let j = 0; j < 8; j++) {
    if (data[j] !== PNG_SIG[j]) return data
  }
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  const out: Uint8Array[] = [data.subarray(0, 8)]
  let i = 8
  while (i + 12 <= data.length) {
    const len = view.getUint32(i, false)
    const total = 12 + len
    if (i + total > data.length) break
    const type = String.fromCharCode(data[i + 4]!, data[i + 5]!, data[i + 6]!, data[i + 7]!)
    if (!PNG_STRIP.has(type)) {
      out.push(data.subarray(i, i + total))
    }
    i += total
    if (type === 'IEND') break
  }
  return concat(out)
}

function stripWebp(data: Uint8Array): Uint8Array {
  if (data.length < 12) return data
  const riff = String.fromCharCode(...data.subarray(0, 4))
  const webp = String.fromCharCode(...data.subarray(8, 12))
  if (riff !== 'RIFF' || webp !== 'WEBP') return data

  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  const chunks: Uint8Array[] = []
  let i = 12
  while (i + 8 <= data.length) {
    const fourcc = String.fromCharCode(...data.subarray(i, i + 4))
    const size = view.getUint32(i + 4, true)
    const padded = size + (size & 1)
    if (i + 8 + padded > data.length) break

    if (fourcc !== 'EXIF' && fourcc !== 'XMP ') {
      const chunk = new Uint8Array(data.subarray(i, i + 8 + padded))
      // Clear EXIF (0x08) and XMP (0x04) feature flags in VP8X header
      if (fourcc === 'VP8X' && size >= 1) {
        chunk[8] = chunk[8]! & ~0x0c
      }
      chunks.push(chunk)
    }
    i += 8 + padded
  }

  const bodyLen = chunks.reduce((n, c) => n + c.length, 0)
  const header = new Uint8Array(12)
  header.set(data.subarray(0, 4), 0)
  new DataView(header.buffer).setUint32(4, 4 + bodyLen, true)
  header.set(data.subarray(8, 12), 8)
  return concat([header, ...chunks])
}

export function stripImageMetadata(bytes: Uint8Array, mimeType: string): Uint8Array {
  if (mimeType === 'image/jpeg') return stripJpeg(bytes)
  if (mimeType === 'image/png') return stripPng(bytes)
  if (mimeType === 'image/webp') return stripWebp(bytes)
  return bytes
}
