import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it } from 'vitest'
import type { NpcItem } from '../src/data/npc'
import { FeedStore, type Row } from '../src/lib/feed-store'

const store = () => {
  const db = new DatabaseSync(':memory:')
  return new FeedStore({ exec: (q, ...b) => db.prepare(q).all(...b) as Row[] })
}

const status: NpcItem = {
  id: 'yap-s-1',
  tokoh: 'yap',
  kind: 'status',
  publishAt: 2000,
  caption: 'Bata untuk pekan baru.',
  fact: { text: 'Selepas kebakaran dan banjir pada 1881, kilang batanya turut membekalkan bahan untuk membina semula pekan.', source: 3 },
}
const reply: NpcItem = { id: 'yap-k-1', tokoh: 'yap', kind: 'comment', publishAt: 1000, on: 'ramlee-jalan', replyTo: 'ramlee-jalan-k1', text: 'Betul tu.' }
const like: NpcItem = { id: 'yap-l-1', tokoh: 'yap', kind: 'like', publishAt: 1000, on: 'razak-jalan' }

describe('FeedStore', () => {
  it('stores each item once when the same batch is appended twice', () => {
    const s = store()
    expect(s.append([status, reply, like])).toEqual(['yap-s-1', 'yap-k-1', 'yap-l-1'])
    expect(s.append([status, reply, like])).toEqual([])
    expect(s.list(5000)).toEqual([reply, like, status])
  })
  it('keeps one like per tokoh per post and refuses self-likes', () => {
    const s = store()
    s.append([like])
    expect(s.append([{ ...like, id: 'yap-l-2' }, { id: 'yap-l-3', tokoh: 'yap', kind: 'like', publishAt: 1000, on: 'yap-jalan' }])).toEqual([])
    expect(s.append([{ ...like, id: 'ramlee-l-1', tokoh: 'ramlee' }])).toEqual(['ramlee-l-1'])
  })
  it('stops listing a hidden item', () => {
    const s = store()
    s.append([status, reply])
    expect(s.hide('yap-k-1')).toBe(true)
    expect(s.hide('no-such-item')).toBe(false)
    expect(s.list(5000)).toEqual([status])
  })
  it('hides the replies under a hidden comment, replies to replies included', () => {
    const s = store()
    const top: NpcItem = { id: 'yap-k-2', tokoh: 'yap', kind: 'comment', publishAt: 1000, on: 'ramlee-jalan', text: 'Bata dulu.' }
    const answer: NpcItem = { id: 'ramlee-k-1', tokoh: 'ramlee', kind: 'comment', publishAt: 1100, on: 'ramlee-jalan', replyTo: 'yap-k-2', text: 'Lagu dulu.' }
    const again: NpcItem = { id: 'yap-k-3', tokoh: 'yap', kind: 'comment', publishAt: 1200, on: 'ramlee-jalan', replyTo: 'ramlee-k-1', text: 'Dua-dua.' }
    s.append([reply, top, answer, again])
    expect(s.hide('yap-k-2')).toBe(true)
    expect(s.list(5000)).toEqual([reply])
  })
  it('lists nothing while paused and everything again once resumed', () => {
    const s = store()
    s.append([status, reply])
    expect(s.isPaused()).toBe(false)
    s.setPaused(true)
    expect(s.isPaused()).toBe(true)
    expect(s.list(5000)).toEqual([])
    s.setPaused(false)
    expect(s.list(5000)).toEqual([reply, status])
  })
  it('lists only published items from the last 14 days', () => {
    const now = Date.UTC(2026, 11, 15)
    const fourteenDays = 14 * 86_400_000
    const at = (id: string, publishAt: number): NpcItem => ({ ...like, id, tokoh: 'ramlee', on: id, publishAt })
    const s = store()
    s.append([at('too-old', now - fourteenDays), at('oldest-kept', now - fourteenDays + 1), at('now', now), at('queued', now + 1)])
    expect(s.list(now).map((i) => i.id)).toEqual(['oldest-kept', 'now'])
  })
  it('lists at most the newest 300 items', () => {
    const s = store()
    s.append(Array.from({ length: 305 }, (_, n) => ({ ...like, id: `l-${n}`, on: `post-${n}`, publishAt: 1000 + n })))
    const listed = s.list(5000)
    expect(listed.length).toBe(300)
    expect([listed[0]!.id, listed.at(-1)!.id]).toEqual(['l-5', 'l-304'])
  })
})

describe('FeedStore media posts', () => {
  const post: NpcItem = { id: 'yap-media-7', tokoh: 'yap', kind: 'post', publishAt: 1500, media: 'image', file: 'npc/yap/7.jpg', alt: 'Bata di tapak.', caption: 'Bata baru sampai.', request: 7 }
  it('stores a media post once and lists it in publish order with other items', () => {
    const s = store()
    expect(s.append([post, post, reply])).toEqual(['yap-media-7', 'yap-k-1'])
    expect(s.list(5000)).toEqual([reply, post])
  })
  it('refuses a self-like on a media post and hides the post', () => {
    const s = store()
    s.append([post])
    expect(s.append([{ id: 'yap-l-9', tokoh: 'yap', kind: 'like', publishAt: 1600, on: 'yap-media-7' }])).toEqual([])
    expect(s.append([{ id: 'ramlee-l-9', tokoh: 'ramlee', kind: 'like', publishAt: 1600, on: 'yap-media-7' }])).toEqual(['ramlee-l-9'])
    expect(s.hide('yap-media-7')).toBe(true)
    expect(s.list(5000).map((i) => i.id)).toEqual(['ramlee-l-9'])
  })
})
