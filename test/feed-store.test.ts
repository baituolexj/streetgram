import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it } from 'vitest'
import type { NpcItem } from '../src/data/npc'
import { FeedStore, type Row } from '../src/lib/feed-store'

const open = (db: DatabaseSync) => new FeedStore({ exec: (q, ...b) => db.prepare(q).all(...b) as Row[] })
const store = () => open(new DatabaseSync(':memory:'))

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

describe('FeedStore tokoh ids', () => {
  const yap = 'b9120274-a3c9-4210-8781-989fc7761407'
  const ramlee = '3a545d2e-f3e6-4e6e-89cb-0cfe03ad7081'
  it('stores the tokoh UUID and lists the slug', () => {
    const db = new DatabaseSync(':memory:')
    open(db).append([status])
    expect(db.prepare('SELECT tokoh FROM items').all()).toEqual([{ tokoh: yap }])
    expect(open(db).list(5000)).toEqual([status])
  })
  it('rewrites rows stored with a slug to the UUID, every time it opens', () => {
    const db = new DatabaseSync(':memory:')
    open(db)
    db.prepare(`INSERT INTO items (id, tokoh, kind, publish_at, on_post, created_at) VALUES ('old-like', 'ramlee', 'like', 1000, 'yap-kopi', 1)`).run()
    db.prepare(`INSERT INTO media_posts (id, tokoh, publish_at, media, file, alt, caption, request, created_at) VALUES ('old-post', 'yap', 1100, 'image', 'npc/yap/2.jpg', 'Bata.', 'Bata pagi.', 2, 1)`).run()
    const s = open(db)
    open(db)
    expect(db.prepare('SELECT id, tokoh FROM items UNION ALL SELECT id, tokoh FROM media_posts').all()).toEqual([
      { id: 'old-like', tokoh: ramlee },
      { id: 'old-post', tokoh: yap },
    ])
    expect(s.list(5000).map((i) => [i.id, i.tokoh])).toEqual([
      ['old-like', 'ramlee'],
      ['old-post', 'yap'],
    ])
    expect(s.append([{ id: 'yap-l-2', tokoh: 'yap', kind: 'like', publishAt: 1200, on: 'old-post' }])).toEqual([])
  })
  it('keeps a slug like that duplicates a UUID like, and does not list it', () => {
    const db = new DatabaseSync(':memory:')
    open(db).append([like])
    db.prepare(`INSERT INTO items (id, tokoh, kind, publish_at, on_post, created_at) VALUES ('dup', 'yap', 'like', 1000, 'razak-jalan', 1)`).run()
    expect(open(db).list(5000)).toEqual([like])
    expect(db.prepare(`SELECT tokoh FROM items WHERE id = 'dup'`).all()).toEqual([{ tokoh: 'yap' }])
  })
})

it('gates automatic media across restart, pause, replay and moderation', () => {
  const db = new DatabaseSync(':memory:')
  const file = 'npc/b9120274-a3c9-4210-8781-989fc7761407/auto-1800000000000.jpg'
  const post: NpcItem = { kind: 'post', id: 'yap-media-1800000000000', tokoh: 'yap', media: 'image',
    publishAt: 2000, request: 1800000000000, caption: 'Kopi.', alt: 'Kopi', file }
  const first = open(db)
  expect(first.hasVisibleMedia(file, 2000)).toBe(false)
  expect(first.commit([post], 1000)).toEqual([post.id])
  const next = open(db)
  expect(next.commit([post], 2000)).toEqual([])
  expect(next.hasVisibleMedia(file, 1999)).toBe(false)
  expect(next.hasVisibleMedia(file, 2000)).toBe(true)
  next.setPaused(true)
  expect(next.hasVisibleMedia(file, 2000)).toBe(false)
  next.setPaused(false)
  next.hide(post.id)
  expect(open(db).hasVisibleMedia(file, 2000)).toBe(false)
  db.close()
})
