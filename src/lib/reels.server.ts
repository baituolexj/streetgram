// Hourly sync of the channel's Shorts into R2 (sync/reels.json). Runs from the cron in src/server.ts
// and from POST /api/admin/sync-reels.
import { tokohList } from '../data/tokoh'
import { cfEnv } from './photos.server'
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
  const res = await fetch(feedUrl(channel), { headers: { 'user-agent': 'streetgram-sync' } })
  if (!res.ok) return { error: `feed ${res.status}` }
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
