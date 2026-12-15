// Links KJ sets by hand in /admin → Terbit. Stored in R2 at config/links.json.
import { ytId } from './yt'

export interface SiteLinks {
  updated?: string
  /** handle → YouTube Short URL. Wins over the hourly sync. */
  youtube: Record<string, string>
  shop: { comic?: string; cards?: string }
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
    if (k !== 'comic' && k !== 'cards') return `unknown product ${k}`
    if (!u) delete next.shop[k]
    else if (!validGumroad(u.trim())) return `not a Gumroad product link: ${u}`
    else next.shop[k] = u.trim()
  }
  next.updated = new Date().toISOString()
  return next
}

// The original cards URL was configured before publication. Terbit can enable it once live.
export function checkoutLinks(manual: SiteLinks['shop'], build: SiteLinks['shop']) {
  const draftCards = 'https://baituolexj.gumroad.com/l/tkpuoz'
  return {
    comic: manual.comic || build.comic || 'https://baituolexj.gumroad.com/l/zgsgqn',
    cards: manual.cards || (build.cards === draftCards ? undefined : build.cards),
  }
}
