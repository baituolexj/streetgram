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
    expect(s.list()).toEqual([reply, like, status])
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
    expect(s.list()).toEqual([status])
  })
})
