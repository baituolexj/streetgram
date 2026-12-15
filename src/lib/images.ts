// Widths the photo route will resize to. A fixed list keeps the Images transform count
// (and the cache) small: any other ?w= is snapped up to the next allowed width.
export const PHOTO_WIDTHS = [320, 640, 1280] as const

export function snapWidth(raw: string | null): number | null {
  if (!raw) return null
  const n = Number(raw)
  if (!Number.isFinite(n) || n <= 0) return null
  return PHOTO_WIDTHS.find((w) => w >= n) ?? PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1]
}

// AVIF if the browser says it takes it, else WebP.
export function pickFormat(accept: string | null): 'image/avif' | 'image/webp' {
  return accept && accept.includes('image/avif') ? 'image/avif' : 'image/webp'
}

export const photoSrc = (key: string, w?: number) =>
  `/api/photos?key=${encodeURIComponent(key)}${w ? `&w=${w}` : ''}`

export const photoSrcSet = (key: string) => PHOTO_WIDTHS.map((w) => `${photoSrc(key, w)} ${w}w`).join(', ')
