import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it, vi } from 'vitest'
import { feedAt } from '../src/data/feed'
import type { NpcComment, NpcItem, NpcStatus } from '../src/data/npc'
import { FeedStore, type Row } from '../src/lib/feed-store'
import { decide, decisionText, finish, type Life } from '../src/lib/npc-life'
import { factsFor, nextDecision, WakeTurn } from '../src/lib/npc'

const kl = (time: string, day = 15) => new Date('2026-12-' + day + 'T' + time + ':00+08:00')
const now = kl('16:02')
const time = now.getTime()
const story: NpcStatus = {
  id: 'draft',
  kind: 'status',
  tokoh: 'yap',
  caption: 'Bata masih barang utama.',
  publishAt: kl('07:00', 16).getTime(),
}
const mine: NpcComment = { id: 'mine', kind: 'comment', tokoh: 'yap', on: 'ramlee-beca', text: 'Kerja keras.', publishAt: time - 1000 }
const reply: NpcComment = { ...mine, id: 'their-reply', tokoh: 'ramlee', text: 'Jom minum kopi?', replyTo: 'mine', publishAt: time - 900 }

function wake(rows: NpcItem[] = [], previous?: Life, at = now, delivery = false, queued: NpcStatus[] = []) {
  const feed = feedAt(at, rows, 'agent')
  const decision = decide('yap', at, feed, rows, previous, delivery, queued)
  const turn = new WakeTurn({ self: 'yap', feed, now: at, decision, facts: factsFor('yap') })
  return { decision, turn, done: () => finish(decision, turn.added, false) }
}

describe('react, act, wait', () => {
  it('spends one goal a day, skips quiet checks and wakes at the next activity', () => {
    const first = wake()
    expect(first.decision.mode).toBe('act')
    expect(first.decision.goal?.task).toContain('brickwork')
    const quiet = wake([], first.done(), kl('18:59'))
    expect(quiet.decision.mode).toBe('wait')
    expect(quiet.turn.apply({ type: 'like', post: 'ramlee-beca' })).toMatch(/^Ditolak/)
    expect(nextDecision('yap', kl('18:59'), 0.9)).toEqual(kl('19:00'))
    expect(wake([], quiet.done(), kl('19:00')).decision.mode).toBe('wait')
    expect(wake([], quiet.done(), kl('19:00', 16)).decision.goal?.task).toContain('Review the day')
    expect(nextDecision('yap', kl('22:59'), 0)).toEqual(kl('07:00', 16))
    expect(wake([], first.done(), kl('23:30'), true).decision.mode).toBe('wait')
    expect(wake([], first.done(), now, true).decision.mode).toBe('react')
  })

  it('remembers a single private plan through a date change and spends it once', () => {
    const first = wake([mine, reply])
    expect(first.turn.plan('Kopi', 0)).toMatch(/^Ditolak/)
    expect(first.turn.plan('Kopi bersama Ramlee', 12)).toMatch(/^Disimpan/)
    expect(first.turn.plan('Makan', 19)).toMatch(/^Ditolak/)
    expect(first.turn.added).toEqual([])
    const morning = wake([], structuredClone(first.done()), kl('07:00', 16))
    expect(morning.decision.mode).toBe('wait')
    const lunch = wake([], morning.done(), kl('12:05', 16))
    expect(lunch.decision.goal?.task).toBe('Kopi bersama Ramlee')
    expect(lunch.done().followUp).toBeUndefined()
    expect(wake([], lunch.done(), kl('12:15', 16)).decision.mode).toBe('wait')
  })

  it('keeps a direct reply beyond the visitor cutoff and recovers it after a failed turn', () => {
    const rows = [
      mine,
      reply,
      ...Array.from({ length: 7 }, (_, i) => ({ ...reply, id: 'extra' + i, replyTo: undefined, text: 'Extra', publishAt: time - 100 + i })),
    ]
    expect(
      feedAt(now, rows)
        .photos.find((p) => p.id === mine.on)
        ?.comments.some((c) => c.id === reply.id),
    ).toBe(false)
    const first = wake(rows)
    expect(first.decision.events.map((e) => e.kind)).toEqual(['reply'])
    expect(decisionText(first.decision)).toContain(reply.text)
    const retry = wake(rows, first.decision.life)
    expect(retry.decision.life.relationships.ramlee?.interactions).toBe(2)
    expect(retry.decision.events[0]?.id).toBe(reply.id)
    expect(wake(rows, retry.done()).decision.mode).toBe('wait')
    expect(wake([mine], first.decision.life).decision.events).toEqual([])
    expect(wake(rows, first.decision.life, kl('16:02', 16)).decision.events).toEqual([])
  })

  it('ranks replies and mentions above stories, leaving only unseen events for the next check', () => {
    const mention = { ...reply, id: 'mention', replyTo: undefined, text: 'Salam @yapahloy.' }
    const stories: NpcItem[] = Array.from({ length: 3 }, (_, i) => ({ ...story, id: 's' + i, tokoh: 'ramlee', publishAt: time - 3 + i }))
    const rows = [mine, reply, mention, ...stories, story]
    const first = wake(rows)
    expect(first.decision.events.map((e) => e.id)).toEqual([reply.id, 'mention', 's2', 's1'])
    expect(decisionText(first.decision)).toContain('[story s2 on s2]')
    expect(nextDecision('yap', now, 0, true)).toEqual(kl('16:12'))
    const next = wake(rows, first.done())
    expect(next.decision.events.map((e) => e.id)).toEqual(['s0'])
    expect(next.turn.apply({ type: 'status', caption: 'Hujan.' })).toMatch(/^Ditolak/)
    expect(wake(rows, next.done()).decision.mode).toBe('wait')
  })

  it('lets a tokoh like and comment on a story, and hears the reply on it', () => {
    const theirs: NpcStatus = { id: 'ramlee-story', kind: 'status', tokoh: 'ramlee', caption: 'Take pertama pagi ni.', publishAt: time - 600 }
    const first = wake([theirs])
    expect(first.decision.events.map((e) => [e.kind, e.post])).toEqual([['story', 'ramlee-story']])
    const like = first.turn.apply({ type: 'like', post: 'ramlee-story' })
    const comment = first.turn.apply({ type: 'comment', post: 'ramlee-story', text: 'Semoga lancar.' }) as NpcComment
    expect(like).toMatchObject({ kind: 'like', on: 'ramlee-story' })
    expect(comment).toMatchObject({ kind: 'comment', on: 'ramlee-story' })
    const rows: NpcItem[] = [theirs, like as NpcItem, comment]
    const status = feedAt(now, rows).statuses.find((s) => s.id === 'ramlee-story')!
    expect(status.likedBy).toEqual(['yap'])
    expect(status.comments.map((c) => c.text)).toEqual(['Semoga lancar.'])
    const answer: NpcComment = { id: 'ramlee-answer', kind: 'comment', tokoh: 'ramlee', on: 'ramlee-story', replyTo: comment.id, text: 'Terima kasih, Tauke.', publishAt: time + 60 }
    const later = wake([...rows, answer], first.done(), new Date(time + 120))
    expect(later.decision.events.map((e) => [e.kind, e.id])).toEqual([['reply', 'ramlee-answer']])
    expect(later.turn.apply({ type: 'comment', post: 'ramlee-story', text: 'Lagi sekali?' })).toMatch(/^Ditolak/)
  })

  it('counts a like once without requiring a response', () => {
    const rows: NpcItem[] = [{ kind: 'like', id: 'like', on: 'yap-jalan', tokoh: 'ramlee', publishAt: time }]
    const first = wake(rows, wake().done())
    expect(first.decision.mode).toBe('wait')
    expect(wake(rows, first.decision.life).decision.life.relationships.ramlee?.interactions).toBe(1)
  })

  it('rejects repeats, self replies, and a third comment on the same thread in a day', () => {
    const first = wake([mine, reply])
    const action = { type: 'comment' as const, post: mine.on, text: 'Esok boleh.', replyTo: reply.id }
    expect(first.turn.apply({ ...action, post: 'ramlee-studio', replyTo: null, text: 'KERJA   keras!' })).toMatch(/^Ditolak/)
    expect(first.turn.apply({ ...action, replyTo: mine.id })).toMatch(/^Ditolak/)
    expect(first.turn.apply({ ...action, replyTo: undefined })).toMatch(/^Ditolak/)
    expect(first.turn.apply(action)).toMatchObject({ replyTo: reply.id })
    expect(first.turn.apply({ ...action, text: 'Kopi.' })).toMatch(/^Ditolak/)
    const again = { ...reply, id: 'again', replyTo: first.turn.added[0]!.id, publishAt: time + 1 }
    const next = wake([mine, reply, ...first.turn.added, again], first.done(), kl('16:15'))
    expect(next.turn.apply({ ...action, replyTo: again.id, text: 'Baiklah.' })).toMatch(/^Ditolak/)
  })

  it('sees pending drafts, publishes in the current activity and avoids a second story', () => {
    const first = wake([], undefined, now, false, [story])
    expect(decisionText(first.decision)).toContain(story.caption)
    expect(first.turn.apply({ type: 'status', caption: story.caption })).toMatch(/^Ditolak/)
    expect(first.turn.apply({ type: 'status', caption: 'Bata baharu.' })).toMatchObject({ publishAt: time })
    expect(first.turn.apply({ type: 'status', caption: 'Bata lagi.' })).toMatch(/^Ditolak/)
    expect(feedAt(now, first.turn.added).statuses[0]?.mood).toContain('Tapak binaan')
    expect(wake(first.turn.added).turn.apply({ type: 'status', caption: 'Dinding.' })).toMatch(/^Ditolak/)
  })
})

describe('feed commit and upgrade', () => {
  it('moves only mismatched unpublished drafts to the next matching activity, once', () => {
    const db = new DatabaseSync(':memory:')
    const open = () => new FeedStore({ exec: (q, ...b) => db.prepare(q).all(...b) as Row[] })
    vi.useFakeTimers()
    try {
      vi.setSystemTime(now)
      const store = open()
      store.append([story, { ...story, id: 'old', publishAt: kl('07:00').getTime() }, { ...story, id: 'same', publishAt: time + 1 }], time)
      for (const current of [open(), open()]) {
        expect(current.drafts('yap', time).map((i) => i.publishAt)).toEqual([time + 1, kl('14:00', 16).getTime()])
        expect(current.list(time)[0]?.publishAt).toBe(kl('07:00').getTime())
      }
      expect(store.commit([{ ...story, id: 'stale', publishAt: time }], kl('19:00').getTime())).toEqual([])
      expect(store.commit([mine], time)).toEqual([mine.id])
      store.hide(mine.id)
      expect(store.commit([reply], time)).toEqual([])
      store.setPaused(true)
      expect(store.commit([{ ...story, id: 'paused', publishAt: time }], time)).toEqual([])
    } finally {
      vi.useRealTimers()
      db.close()
    }
  })

  it('stores likes and comments on a visible story, but not a self-like', () => {
    const db = new DatabaseSync(':memory:')
    const store = new FeedStore({ exec: (q, ...b) => db.prepare(q).all(...b) as Row[] })
    try {
      const theirs: NpcStatus = { id: 'ramlee-story', kind: 'status', tokoh: 'ramlee', caption: 'Take pertama.', publishAt: time - 600 }
      store.append([theirs], time - 600)
      const like: NpcItem = { kind: 'like', id: 'yap-like', tokoh: 'yap', on: theirs.id, publishAt: time }
      const comment: NpcComment = { ...mine, id: 'yap-on-story', on: theirs.id }
      const selfLike: NpcItem = { kind: 'like', id: 'self-like', tokoh: 'ramlee', on: theirs.id, publishAt: time }
      expect(store.commit([like, comment, selfLike], time)).toEqual([like.id, comment.id])
      expect(store.commit([{ ...comment, id: 'nowhere', on: 'missing' }], time)).toEqual([])
    } finally {
      db.close()
    }
  })
})
