import { tokohList } from '../data/tokoh'

export function reelKey(file: string | null) {
  const person = file ? tokohList.find((t) => t.reel.file === file) : undefined
  return person ? `reels/${person.reel.file}` : null
}

// A native video element requests one contiguous byte range at a time.
export function byteRange(header: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header)
  if (!match) return null
  const [, start, end] = match
  const offset = start ? Number(start) : Math.max(0, size - Number(end))
  const last = start && end ? Math.min(Number(end), size - 1) : size - 1
  return offset <= last ? { offset, length: last - offset + 1 } : null
}
