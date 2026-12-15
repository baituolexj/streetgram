import { useEffect, useState } from 'react'
import type { ReelLink } from './youtube'

// Links synced from the channel feed by the hourly cron, fetched once per page load.
let cache: Promise<Record<string, ReelLink>> | null = null
const load = () =>
  (cache ??= fetch('/api/reels')
    .then((r) => (r.ok ? r.json() : { reels: {} }))
    .then((d) => (d as { reels?: Record<string, ReelLink> }).reels ?? {})
    .catch(() => ({})))

/** YouTube link for a tokoh: the synced one when there is one, else the one in tokoh.ts. */
export function useReelLink(t: { handle: string; reel: { youtube?: string } }): string | undefined {
  const all = useSyncedReels()
  return all?.[t.handle]?.url ?? t.reel.youtube
}

export function useSyncedReels(): Record<string, ReelLink> | null {
  const [reels, setReels] = useState<Record<string, ReelLink> | null>(null)
  useEffect(() => {
    let on = true
    load().then((r) => on && setReels(r))
    return () => {
      on = false
    }
  }, [])
  return reels
}
