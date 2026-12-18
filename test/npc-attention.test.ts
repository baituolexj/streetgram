import { DatabaseSync } from 'node:sqlite'
import { feedAt } from '../src/data/feed'
import type { NpcComment } from '../src/data/npc'
import { decide, finish, restoreReadState, type Life } from '../src/lib/npc-life'
import { factsFor, nowText, WakeTurn } from '../src/lib/npc'
import { FeedStore, type Row } from '../src/lib/feed-store'
import { describe, it, expect } from 'vitest'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { readThrough, consider, eligibleAt, motivation, nextCheck } from '../src/lib/npc-attention'
import { policies, scenes, replay } from '../experiments/npc-attention/replay'
import { klDateTime } from '../src/lib/time'

const kl = (hm: string) => Date.parse('2026-12-15T' + hm + ':00+08:00')

describe('offline attention experiment', () => {
  it('rejects plans made for an entire offline activity', () => {
    const now = new Date('2026-12-17T15:30:00+08:00')
    const feed = feedAt(now, [])
    const decision = decide('ramlee', now, feed, [])
    const turn = new WakeTurn({ self: 'ramlee', feed, now, facts: factsFor('ramlee'), decision })
    expect(turn.plan('Balas kemudian', 20)).toMatch(/^Ditolak/)
    expect(turn.plan('Minum kopi', 13)).toMatch(/^Disimpan/)
  })
  it('checks a burst together, without another roll or a reply during a performance', () => {
    const first = eligibleAt('ramlee', kl('20:30'), 4)
    expect(klDateTime(new Date(first)).slice(0, 10)).toBe('2026-12-16')
    expect(first).toBeGreaterThanOrEqual(kl('09:00') + 24 * 3600_000)
    expect(eligibleAt('ramlee', kl('21:10'), 4)).toBe(first)
    expect(nextCheck('ramlee', first, 4)).toBe(first)
  })
  it('provides a last check before going on stage and a morning check before filming', () => {
    for (let i = 1; i <= 30; i++) {
      const evening = eligibleAt('ramlee', kl('15:30'), i, true)
      expect(evening).toBeLessThan(kl('20:00'))
      const morning = eligibleAt('ramlee', kl('20:30'), i, true)
      expect(morning).toBeGreaterThan(kl('09:00') + 24 * 3600_000)
      expect(morning).toBeLessThanOrEqual(kl('09:30') + 24 * 3600_000)
    }
  })
  it('prevents a one-minute reply at shift change', () => {
    expect(replay(scenes[5]!, policies[0], 1).firstRead).toBe(1)
    expect(replay(scenes[5]!, policies[1], 1).firstRead).toBeGreaterThanOrEqual(6)
  })
  it('ends the actual acknowledgment and preserves questions after thanks', () => {
    expect(replay(scenes[0]!, policies[2], 1)).toMatchObject({ replies: 0, considered: 0 })
    const question = {
      kind: 'comment' as const,
      id: 'hello',
      tokoh: 'yap' as const,
      text: 'Terima kasih! Esok boleh?',
      on: 'ramlee-beca',
      publishAt: 0,
    }
    expect(motivation(question, [], 1)).not.toBe('acknowledgment')
    expect(motivation({ ...question, replyTo: 'gone' }, [], 1)).toBe('end thread')
  })
  it('keeps the depth limit across long pauses even for very talkative characters', () => {
    for (const scene of scenes) {
      for (let seed = 1; seed <= 5; seed++) {
        const result = replay(scene, policies[2], seed)
        expect(result.replies).toBeLessThanOrEqual(3)
        expect(result.firstRead).toBeGreaterThanOrEqual(5)
        expect(result.firstRead).toBeLessThan(1440)
      }
    }
  })
})

if (process.env.NPC_EXPERIMENT === '1') {
  it('writes reproducible paired simulations for the local report', () => {
    const trials = 500
    const data = [1, 0.6].map((willingness) =>
      scenes.map((scene) =>
        policies.map((policy) => {
          const runs = Array.from({ length: trials }, (_, i) => replay(scene, policy, i + 1, willingness))
          const reads = runs.map((r) => r.firstRead).sort((a, b) => a - b)
          const count = (n: number) => runs.filter((r) => r.replies >= n).length
          const mean = (values: number[]) => values.reduce((n, v) => n + v, 0) / trials
          const stats = {
            p50: Math.round(reads[trials / 2 - 1]!),
            p90: Math.round(reads[trials * 0.9 - 1]!),
            quick: reads.filter((n) => n <= 25).length,
            first: count(1),
            three: count(3),
            four: count(4),
            attempts: mean(runs.map((r) => r.considered)),
            work: mean(runs.map((r) => r.workInterruptions)),
            replies: mean(runs.map((r) => r.replies)),
          }
          expect(stats.p90).toBeLessThan(1440)
          if (policy === policies[2] || policy === policies[3]) expect(stats.four).toBe(0)
          console.log(scene.label, willingness, policy, JSON.stringify(stats))
          return { ...stats, traces: runs.slice(0, 12).map((r) => r.steps) }
        }),
      ),
    )
    mkdirSync('.audit', { recursive: true })
    const template = readFileSync('experiments/npc-attention/report.html', 'utf8')
    const results = JSON.stringify({ trials, policies, scenes, data }).replaceAll('<', '\\u003c')
    writeFileSync('.audit/attention.json', results)
    writeFileSync(
      '.audit/npc-attention.html',
      template.replace('__RESULTS__', () => results),
    )
  }, 240000)
}

describe('phone checks in the live decision path', () => {
  it('withholds fresh messages from prompt, inbox, relationship and tools until a full five minutes before a check', () => {
    const db = new DatabaseSync(':memory:')
    try {
      const store = new FeedStore({ exec: (q, ...b) => db.prepare(q).all(...b) as Row[] })
      const slot = nextCheck('yap', kl('12:00'), 1)
      const incoming: NpcComment = {
        kind: 'comment',
        tokoh: 'ramlee',
        id: 'initial',
        on: 'yap-bata',
        text: 'Esok kita minum kopi?',
        publishAt: slot - 7 * 60000,
      }
      const committed = slot - 60_000
      store.append([incoming], committed)
      const own = { ...incoming, id: 'self', tokoh: 'yap' as const, on: 'ramlee-beca', text: 'Beca.' }
      store.append([own], committed)
      const check = (at: number, life?: Life) => {
        const now = new Date(at)
        const rows = store.list(at, { self: 'yap', through: readThrough('yap', at, 1) })
        const feed = feedAt(now, rows, 'agent')
        const decision = consider(decide('yap', now, feed, rows, life), rows, 1)
        return { decision, feed, turn: new WakeTurn({ self: 'yap', feed, now, facts: factsFor('yap'), decision }) }
      }
      const before = eligibleAt('yap', committed, 1) - 1
      expect(before).toBeGreaterThan(slot)
      const early = check(before)
      expect(store.list(before)).toHaveLength(2)
      expect(nowText('yap', early.feed, new Date(before))).not.toContain(incoming.text)
      expect(early.decision.life.history.map((i) => i.id)).toContain(own.id)
      expect(early.decision.life.seen).not.toContain(incoming.id)
      expect(early.decision.events).toEqual([])
      const reply = { type: 'comment' as const, post: incoming.on, replyTo: incoming.id, text: 'Boleh.' }
      expect(early.turn.apply(reply)).toMatch(/^Ditolak/)
      const due = check(before + 1, finish(early.decision, [], false))
      expect(due.decision.mode).toBe('react')
      expect(due.turn.apply(reply)).toMatchObject({ replyTo: incoming.id })
      expect(check(before + 2, finish(due.decision, due.turn.added, false)).decision.events).toEqual([])
      store.hide(incoming.id)
      expect(check(before + 2).decision.events).toEqual([])
    } finally {
      db.close()
    }
  })

  it('keeps old reads when the phone cutoff moves backward and restores an answered parent without counting it twice', () => {
    const db = new DatabaseSync(':memory:')
    try {
      const store = new FeedStore({ exec: (q, ...b) => db.prepare(q).all(...b) as Row[] })
      const now = new Date(kl('16:55'))
      const comment: NpcComment = { kind: 'comment', id: 'yap', on: 'ramlee-beca', tokoh: 'yap', text: 'Salam.', publishAt: kl('16:02') }
      const answer: NpcComment = { ...comment, id: 'ramlee', replyTo: 'yap', tokoh: 'ramlee', text: 'Benar!', publishAt: kl('16:31') }
      const fresh = { ...comment, id: 'fresh', text: 'Kopi?', publishAt: kl('16:54') }
      store.append([comment, answer, fresh], kl('16:54'))
      const old = [comment, answer]
      const life = finish(decide('ramlee', now, feedAt(now, old, 'agent'), old), [], false)
      for (const original of [life, { ...life, seen: ['ramlee'] }]) {
        const previous = restoreReadState(original)!
        const rows = store.list(+now, { self: 'ramlee', through: kl('14:00'), seen: previous.seen })
        expect(rows.map((i) => i.id)).toEqual(['yap', 'ramlee'])
        const d = decide('ramlee', now, feedAt(now, rows, 'agent'), rows, previous)
        expect(d.life.seen).toContain('yap')
        expect(d.life.relationships).toEqual(life.relationships)
        expect(d.events).toEqual([])
      }
      store.hide('yap')
      expect(store.list(+now, { self: 'ramlee', through: kl('14:00'), seen: life.seen })).toEqual([])
    } finally {
      db.close()
    }
  })

  it('keeps a three-reply conversation closed even after the rolling daily cap expires', () => {
    const now = new Date(kl('12:30'))
    const rows: NpcComment[] = Array.from({ length: 4 }, (_, i) => ({
      id: 'c' + i,
      kind: 'comment',
      tokoh: i % 2 ? 'ramlee' : 'yap',
      on: 'ramlee-beca',
      text: 'Kopi esok?',
      replyTo: i ? 'c' + (i - 1) : undefined,
      publishAt: +now - (3 - i) * 13 * 3600000,
    }))
    const feed = feedAt(now, rows, 'agent')
    const quiet = finish(decide('yap', now, feed, []), [], false)
    const base = decide('yap', now, feed, rows, quiet)
    expect(base.events[0]?.id).toBe('c3')
    const d = consider(base, rows)
    expect(d.mode).toBe('wait')
    expect(d.life.seen).toContain('c3')
    const turn = new WakeTurn({ self: 'yap', feed, now, facts: factsFor('yap'), decision: d })
    expect(turn.apply({ type: 'comment', post: 'ramlee-beca', replyTo: 'c3', text: 'Boleh.' })).toMatch(/^Ditolak/)
  })

  it('reads a closing remark once and skips the model when there is no other reason to act', () => {
    const now = new Date(kl('19:22'))
    const rows: NpcComment[] = [
      { id: 'yap', kind: 'comment', tokoh: 'yap', on: 'ramlee-beca', text: 'Jangan lupa diri.', publishAt: kl('16:02') },
      { id: 'answer', kind: 'comment', tokoh: 'ramlee', on: 'ramlee-beca', text: scenes[0]!.text, replyTo: 'yap', publishAt: kl('16:31') },
    ]
    const feed = feedAt(now, rows, 'agent')
    const quiet = finish(decide('yap', now, feed, []), [], false)
    const d = consider(decide('yap', now, feed, rows, quiet), rows)
    expect(d.mode).toBe('wait')
    expect(d.life.seen).toContain('answer')
    expect(d.life.inbox).toEqual([])
    expect(decide('yap', now, feed, rows, d.life).mode).toBe('wait')
  })
})
