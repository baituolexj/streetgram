import { DatabaseSync } from 'node:sqlite'
import { feedAt } from '../../src/data/feed'
import { activeTokoh } from '../../src/data/personas'
import { tokoh, type TokohId } from '../../src/data/tokoh'
import { FeedStore, type Row } from '../../src/lib/feed-store'
import { WakeTurn, factsFor, openPosts } from '../../src/lib/npc'
import { attention, consider, nextCheck, readThrough } from '../../src/lib/npc-attention'
import { decide, finish, restoreReadState, type Life } from '../../src/lib/npc-life'
import { HOUR } from '../../src/lib/time'

export type Tally = { wakes: number; turns: number; capped: number; quiet: number; items: number }

// Replays Tokoh.runWake for every active agent against one in-memory feed. The model is
// replaced by an eager stand-in that likes and comments on every turn, so the counts are
// an upper bound on traffic between agents.
export function simulate({ days = 3, cap = Infinity, start = Date.parse('2026-12-15T00:00:00+08:00') } = {}) {
  const db = new DatabaseSync(':memory:')
  const store = new FeedStore({ exec: (q, ...b) => db.prepare(q).all(...(b as never[])) as Row[] })
  const end = start + days * 24 * HOUR
  const tally = Object.fromEntries(activeTokoh.map((id) => [id, { wakes: 0, turns: 0, capped: 0, quiet: 0, items: 0 }])) as Record<TokohId, Tally>
  const lives: Partial<Record<TokohId, Life>> = {}
  const used = new Map<string, number>()
  const next = new Map(activeTokoh.map((id) => [id, nextCheck(id, start + 1)]))
  for (;;) {
    const [id, at] = [...next].sort((a, b) => a[1] - b[1])[0]!
    if (at >= end) break
    next.set(id, nextCheck(id, at + 1))
    const t = tally[id]
    t.wakes++
    const now = new Date(at)
    const a = attention(id, at)
    if (!a.active || a.state === 'offline') continue
    const previous = restoreReadState(lives[id])
    const rows = store.list(at, { self: id, through: readThrough(id, at), seen: previous?.seen ?? [] })
    const feed = feedAt(now, rows, 'agent')
    const decision = consider(decide(id, now, feed, rows, previous, false, store.drafts(id, at)), rows)
    if (decision.mode === 'wait') {
      lives[id] = decision.life
      t.quiet++
      continue
    }
    lives[id] = decision.life
    const day = id + '/' + Math.floor((at - start) / (24 * HOUR))
    if ((used.get(day) ?? 0) >= cap) {
      t.capped++
      continue
    }
    used.set(day, (used.get(day) ?? 0) + 1)
    t.turns++
    const turn = new WakeTurn({ self: id, feed, now, facts: factsFor(id), decision })
    const others = openPosts(feed).filter((p) => p.tokoh !== id)
    const unliked = others.find((p) => !p.likedBy.includes(id))
    if (unliked) turn.apply({ type: 'like', post: unliked.id })
    const reply = decision.events.find((e) => e.kind === 'comment' || e.kind === 'reply')
    const target = others.find((p) => !p.comments.some((c) => c.by === id))
    if (reply) turn.apply({ type: 'comment', post: reply.post, replyTo: reply.id, text: 'Ada masa esok?' })
    else if (target) turn.apply({ type: 'comment', post: target.id, text: `Salam dari @${tokoh[id].handle}. Apa khabar?` })
    if (decision.goal) turn.apply({ type: 'status', text: 'Sibuk hari ini.' })
    const added = store.commit(turn.added, at)
    t.items += added.length
    lives[id] = finish(decision, turn.added.filter((i) => added.includes(i.id)), false)
  }
  db.close()
  return { days, tally }
}

export function report({ days, tally }: ReturnType<typeof simulate>) {
  const rows = Object.entries(tally).map(([id, t]) => ({ id, ...t, turnsPerDay: +(t.turns / days).toFixed(1), wakesPerDay: +(t.wakes / days).toFixed(1) }))
  const sum = (k: keyof Tally) => rows.reduce((s, r) => s + r[k], 0)
  const perDay = (k: keyof Tally) => +(sum(k) / days).toFixed(1)
  return { rows, perDay: { wakes: perDay('wakes'), turns: perDay('turns'), capped: perDay('capped'), items: perDay('items') } }
}
