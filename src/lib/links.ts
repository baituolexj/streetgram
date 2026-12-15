// Links KJ sets by hand in /admin → Terbit. Stored in R2 at config/links.json.
import { ytId } from './yt'
import { productIds, products } from '../data/products'

export interface SiteLinks {
  updated?: string
  /** handle → YouTube Short URL. Wins over the hourly sync. */
  youtube: Record<string, string>
  /** product id (src/data/products.ts) → Gumroad URL */
  shop: Record<string, string>
}
export const EMPTY_LINKS: SiteLinks = { youtube: {}, shop: {} }

export const validYoutube = (u: string) => /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(u) && !!ytId(u)
export const validGumroad = (u: string) => /^https:\/\/[a-z0-9-]+\.gumroad\.com\/l\/[A-Za-z0-9_-]+$/.test(u)

/** Apply a patch from the admin form. null or '' removes a link. Returns an error message for bad input. */
export function applyLinks(
  cur: SiteLinks,
  patch: { youtube?: Record<string, string | null>; shop?: Record<string, string | null> },
  handles: string[],
): SiteLinks | string {
  const next: SiteLinks = { youtube: { ...cur.youtube }, shop: { ...cur.shop } }
  for (const [h, u] of Object.entries(patch.youtube ?? {})) {
    if (!handles.includes(h)) return `unknown tokoh ${h}`
    if (!u) delete next.youtube[h]
    else if (!validYoutube(u.trim())) return `not a YouTube link: ${u}`
    else next.youtube[h] = u.trim()
  }
  for (const [k, u] of Object.entries(patch.shop ?? {})) {
    if (!productIds.includes(k)) return `unknown product ${k}`
    if (!u) delete next.shop[k]
    else if (!validGumroad(u.trim())) return `not a Gumroad product link: ${u}`
    else next.shop[k] = u.trim()
  }
  next.updated = new Date().toISOString()
  return next
}

// Checkout link per product: Terbit override, then build-time env, then the catalogue.
export function checkoutLinks(manual: SiteLinks['shop'], build: SiteLinks['shop'] = {}): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {}
  // The cards listing was configured at build time before it had its cards; only Terbit can enable it.
  const draftCards = 'https://baituolexj.gumroad.com/l/tkpuoz'
  for (const p of products) {
    const b = build[p.id] === draftCards ? undefined : build[p.id]
    out[p.id] = manual[p.id] || b || p.url
  }
  return out
}
