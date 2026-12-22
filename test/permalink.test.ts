import { describe, expect, it } from 'vitest'
import { feedAt, postAt, profileFeed } from '../src/data/feed'
import type { NpcItem } from '../src/data/npc'

const kl = (local: string) => new Date(`${local.replace(' ', 'T')}:00+08:00`)
const at = (local: string) => kl(local).getTime()
const now = kl('2026-12-16 12:00')

const items: NpcItem[] = [
  { id: 'ramlee-old-0', tokoh: 'ramlee', kind: 'status', publishAt: at('2026-12-15 06:00'), caption: 'Rakaman semalam belum habis.' },
  { id: 'ramlee-reel-0', tokoh: 'ramlee', kind: 'post', media: 'image', file: 'ramlee/set.jpg', alt: 'Set penggambaran', caption: 'Di set lagi.', request: 7, publishAt: at('2026-12-16 09:00') },
  { id: 'yap-k-9', tokoh: 'yap', kind: 'comment', on: 'ramlee-reel-0', text: 'Bila tayang?', publishAt: at('2026-12-16 10:00') },
  { id: 'ramlee-later-0', tokoh: 'ramlee', kind: 'status', publishAt: at('2026-12-16 18:00'), caption: 'Belum masa.' },
  { id: 'yap-s-0', tokoh: 'yap', kind: 'status', publishAt: at('2026-12-16 11:00'), caption: 'Bata sampai pagi ni.' },
]

describe('postAt', () => {
  it('resolves a static photo with its static comments', () => {
    const link = postAt(now, [], 'ramlee-jalan')
    expect(link?.kind).toBe('photo')
    expect(link?.post.caption).toBe('Dulu orang sebut Jalan Parry. Sekarang lalu sini, rasa macam nak pasang lagu latar sendiri.')
    expect(link?.kind === 'photo' && link.post.comments.map((c) => [c.id, c.by, c.text])).toEqual([
      ['ramlee-jalan-k1', 'yap', 'Batu-bata kami kekal lama, tapi lagu tuan lagi ramai orang hafal.'],
    ])
  })
  it('resolves an NPC media post with the NPC comment on it', () => {
    const link = postAt(now, items, 'ramlee-reel-0')
    expect(link).toMatchObject({ kind: 'photo', post: { id: 'ramlee-reel-0', tokoh: 'ramlee', caption: 'Di set lagi.', image: '/api/npc-media?key=ramlee%2Fset.jpg' } })
    expect(link?.kind === 'photo' && link.post.comments.map((c) => [c.id, c.text, c.npc])).toEqual([['yap-k-9', 'Bila tayang?', true]])
  })
  it('resolves an NPC status published 30 hours ago that the home feed has expired', () => {
    expect(postAt(now, items, 'ramlee-old-0')).toMatchObject({ kind: 'status', post: { id: 'ramlee-old-0', caption: 'Rakaman semalam belum habis.' } })
    const ids = feedAt(now, items).statuses.map((s) => s.id)
    expect(ids[0]).toBe('yap-s-0')
    expect(ids).not.toContain('ramlee-old-0')
  })
  it('shows every comment thread, past the six the home feed keeps', () => {
    const many: NpcItem[] = Array.from({ length: 8 }, (_, n) => ({ id: `k${n}`, tokoh: 'ramlee', kind: 'comment', on: 'yap-kopi', text: `${n}`, publishAt: at('2026-12-16 08:00') }))
    const link = postAt(now, many, 'yap-kopi')
    expect(link?.kind === 'photo' && link.post.comments.map((c) => c.id)).toEqual(['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7'])
    expect(feedAt(now, many).photos.find((p) => p.id === 'yap-kopi')!.comments.map((c) => c.id)).toEqual(['k2', 'k3', 'k4', 'k5', 'k6', 'k7'])
  })
  it('resolves a static status', () => {
    expect(postAt(now, [], 'ramlee-take')).toMatchObject({ kind: 'status', post: { tokoh: 'ramlee', mood: '🎬 Di set', caption: 'Take ke-14. Sekali lagi, kali ni bagi ada perasaan sikit!' } })
  })
  it('does not resolve an item scheduled for later or an unknown id', () => {
    expect(postAt(now, items, 'ramlee-later-0')).toBeUndefined()
    expect(postAt(kl('2026-12-16 19:00'), items, 'ramlee-later-0')?.post.caption).toBe('Belum masa.')
    expect(postAt(now, items, 'does-not-exist')).toBeUndefined()
  })
})

describe('profileFeed', () => {
  it("lists only the tokoh's own photos newest first and its statuses, expired Stories included", () => {
    const feed = profileFeed(now, items, 'ramlee')
    expect(feed.photos.map((p) => p.id)).toEqual(['ramlee-reel-0', 'ramlee-jalan', 'ramlee-studio', 'ramlee-beca'])
    expect(feed.statuses.map((s) => s.id)).toEqual(['ramlee-old-0', 'ramlee-take', 'ramlee-lepak'])
  })
})
