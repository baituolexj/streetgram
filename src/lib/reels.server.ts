// Hourly sync of the channel's Shorts into R2 (sync/reels.json). Runs from the cron in src/server.ts
// and from POST /api/admin/sync-reels.
import { tokohList } from '../data/tokoh'
import { cfEnv } from './photos.server'
import { EMPTY_LINKS, type SiteLinks } from './links'
import { ytId } from './yt'
import { feedUrl, parseFeed, reelsFromFeed, validChannelId, type ReelLink } from './youtube'

export const REELS_KEY = 'sync/reels.json'

export interface ReelSync {
  synced: string
  reels: Record<string, ReelLink>
}

export async function syncReels(): Promise<ReelSync | { error: string }> {
  const channel = cfEnv.YT_CHANNEL_ID || ''
  const bucket = cfEnv.UPLOADS
  if (!validChannelId(channel)) return { error: 'YT_CHANNEL_ID not set' }
  if (!bucket) return { error: 'no bucket' }
  const res = await fetch(feedUrl(channel), { headers: { 'user-agent': 'streetgram-sync' } }).catch(() => null)
  if (!res?.ok) return { error: `feed ${res ? res.status : 'unreachable'}` }
  const reels = reelsFromFeed(parseFeed(await res.text()), tokohList)
  // Keep links for older videos that dropped out of the feed's latest 15.
  const prev = await readReels()
  const data: ReelSync = { synced: new Date().toISOString(), reels: { ...prev?.reels, ...reels } }
  await bucket.put(REELS_KEY, JSON.stringify(data), { httpMetadata: { contentType: 'application/json' } })
  return data
}

export async function readReels(): Promise<ReelSync | null> {
  const obj = await cfEnv.UPLOADS?.get(REELS_KEY)
  return obj ? ((await obj.json()) as ReelSync) : null
}

// ---- Manual links (/admin → Terbit) ----
export const LINKS_KEY = 'config/links.json'

export async function readLinks(): Promise<SiteLinks> {
  const obj = await cfEnv.UPLOADS?.get(LINKS_KEY)
  return obj ? { ...EMPTY_LINKS, ...((await obj.json()) as SiteLinks) } : EMPTY_LINKS
}
export async function writeLinks(l: SiteLinks) {
  await cfEnv.UPLOADS?.put(LINKS_KEY, JSON.stringify(l), { httpMetadata: { contentType: 'application/json' } })
}

/** Synced links with manual ones on top. */
export async function publicReels(): Promise<{ synced: string | null; reels: Record<string, ReelLink>; shop: SiteLinks['shop'] }> {
  const [sync, links] = await Promise.all([readReels(), readLinks()])
  const reels: Record<string, ReelLink> = { ...sync?.reels }
  for (const [h, url] of Object.entries(links.youtube)) {
    const id = ytId(url)
    if (id) reels[h] = { id, url, title: reels[h]?.title ?? '', published: links.updated ?? reels[h]?.published ?? '' }
  }
  return { synced: sync?.synced ?? null, reels, shop: links.shop }
}
