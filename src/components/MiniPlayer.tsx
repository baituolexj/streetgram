import { useEffect, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { tokohList } from '../data/tokoh'
import { useUI } from './ui'
import { useSyncedReels } from '../lib/useReels'

const KEY = 'sg-mini-closed'

/** The YouTube video id from a youtube.com/shorts/ID or youtu.be/ID link. */
export function ytId(url: string): string | null {
  const m = url.match(/(?:shorts\/|youtu\.be\/|[?&]v=)([A-Za-z0-9_-]{11})/)
  return m ? m[1] : null
}


/**
 * Floating 9:16 player, bottom right.
 * Desktop: autoplays muted (browsers block sound without a tap), 2.5s after load so it
 * doesn't slow the first paint. Phone or reduced motion: a small poster that plays on tap.
 * Closing it is remembered for the session.
 */
export function MiniPlayer() {
  const ui = useUI()
  const path = useRouterState({ select: (s) => s.location.pathname })
  const [state, setState] = useState<'hidden' | 'poster' | 'playing'>('hidden')
  const synced = useSyncedReels()
  // Newest synced Short; before the sync answers (or without one), the last tokoh with a link in tokoh.ts.
  const newest = synced && Object.entries(synced).sort((a, b) => b[1].published.localeCompare(a[1].published))[0]
  const fromSync = newest && tokohList.find((t) => t.handle === newest[0])
  const fallback = [...tokohList].reverse().find((t) => t.reel.youtube && ytId(t.reel.youtube))
  const latest = fromSync ? { ...fromSync, reel: { ...fromSync.reel, youtube: newest![1].url } } : fallback

  useEffect(() => {
    if (sessionStorage.getItem(KEY)) return
    const wide = matchMedia('(min-width: 701px)').matches
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!wide || still) return setState('poster')
    const id = setTimeout(() => setState('playing'), 2500)
    return () => clearTimeout(id)
  }, [])

  if (!latest || state === 'hidden' || path.startsWith('/reels') || path.startsWith('/admin')) return null
  const id = ytId(latest.reel.youtube!)!
  const close = () => {
    sessionStorage.setItem(KEY, '1')
    setState('hidden')
  }
  const src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&loop=1&playlist=${id}&rel=0`

  return (
    <aside className={'mini-player ' + state} aria-label={`${ui.t.watchYoutube}: ${latest.name}`}>
      <button className="mp-x" onClick={close} aria-label="Tutup / Close">
        ×
      </button>
      {state === 'playing' ? (
        <iframe
          src={src}
          title={`Jalan ${latest.name}`}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <button className="mp-poster" onClick={() => setState('playing')}>
          <img src={latest.reel.poster} alt="" />
          <span>▶ {latest.name}</span>
        </button>
      )}
      <a className="mp-yt" href={latest.reel.youtube} target="_blank" rel="noopener">
        {ui.t.watchYoutube} ↗
      </a>
    </aside>
  )
}
