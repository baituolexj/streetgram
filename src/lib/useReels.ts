import { useEffect, useState } from 'react'
import type { ReelLink } from './youtube'

interface SiteData {
  reels: Record<string, ReelLink>
  shop: { comic?: string; cards?: string }
}
// Synced + manual links (/api/reels), fetched once per page load.
let cache: Promise<SiteData> | null = null
const load = () =>
  (cache ??= fetch('/api/reels')
    .then((r) => (r.ok ? r.json() : {}))
    .then((d: Partial<SiteData>) => ({ reels: d.reels ?? {}, shop: d.shop ?? {} }))
    .catch(() => ({ reels: {}, shop: {} })))

function useSiteData(): SiteData | null {
  const [data, setData] = useState<SiteData | null>(null)
  useEffect(() => {
    let on = true
    load().then((d) => on && setData(d))
    return () => {
      on = false
    }
  }, [])
  return data
}

/** YouTube link for a tokoh: manual or synced when there is one, else the one in tokoh.ts. */
export function useReelLink(t: { handle: string; reel: { youtube?: string } }): string | undefined {
  return useSiteData()?.reels[t.handle]?.url ?? t.reel.youtube
}

export function useSyncedReels(): Record<string, ReelLink> | null {
  return useSiteData()?.reels ?? null
}

/** Gumroad links set in /admin → Terbit. */
export function useShopLinks(): SiteData['shop'] {
  return useSiteData()?.shop ?? {}
}
