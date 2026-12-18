import type { NpcComment, NpcItem } from '../data/npc'
import { activityAt, type Decision } from './npc-life'
import type { TokohId } from '../data/tokoh'
import { HOUR, startOfKLHour, hourInKL } from './time'

const MIN = 60_000
type Availability = 'busy' | 'focused' | 'free' | 'casual' | 'offline'
const availability: Partial<Record<TokohId, Record<number, Availability>>> = {
  yap: { 7: 'busy', 12: 'free', 14: 'busy', 19: 'casual' },
  ramlee: { 9: 'focused', 13: 'free', 15: 'focused', 20: 'offline' },
}

// Stable draws prevent duplicate notifications or restarts from changing the result.
export function draw(seed: number, key: string) {
  let h = seed ^ 0x811c9dc5
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193)
  h ^= h >>> 16
  h = Math.imul(h, 0x7feb352d)
  h ^= h >>> 15
  h = Math.imul(h, 0x846ca68b)
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32
}

export function attention(self: TokohId, at: number) {
  const activity = activityAt(self, new Date(at))
  const state = activity.active ? (availability[self]?.[activity.start] ?? 'casual') : 'offline'
  return { ...activity, state }
}

// A day has its own phone checks regardless of who posts. Group pending events
// at the same check. Receiving an event never re-rolls the agent's day.
function checks(self: TokohId, at: number, seed: number, handoffs: boolean) {
  const a = attention(self, at)
  const now = new Date(at)
  const start = startOfKLHour(now) - (hourInKL(now) - a.start) * HOUR
  const roll = (i: number) => draw(seed, self + '/' + a.key + '/' + i)
  const times: number[] = []
  if (a.state === 'busy' || a.state === 'focused') {
    const busy = a.state === 'busy'
    if (handoffs && self === 'ramlee' && a.start === 9) times.push(start + (10 + Math.floor(roll(2) * 21)) * MIN)
    if (roll(0) < (busy ? 0.4 : 0.65)) times.push(start + ((busy ? 120 : 60) + Math.floor(roll(1) * 121)) * MIN)
    if (handoffs && self === 'ramlee' && a.start === 15) times.push(a.until - (5 + Math.floor(roll(2) * 26)) * MIN)
  } else if (a.state !== 'offline') {
    const free = a.state === 'free'
    let check = start
    for (let i = 0; check < a.until; i++) {
      check += ((free ? 20 : 45) + Math.floor(roll(i) * (free ? 41 : 61))) * MIN
      times.push(check)
    }
  }
  return { until: a.until, times: times.filter((t) => t >= start && t < a.until) }
}

export function nextCheck(self: TokohId, after: number, seed = 0, handoffs = true) {
  let cursor = after
  while (cursor < after + 24 * HOUR) {
    const { times, until } = checks(self, cursor, seed, handoffs)
    const next = times.find((t) => t >= after)
    if (next !== undefined) return next
    cursor = until
  }
  throw Error('No phone checks in routine for ' + self)
}

// Admin wakes and old alarms can run personal goals, but cannot advance the
// social clock. A delayed alarm reads only what was available at the last check.
export function readThrough(self: TokohId, now: number, seed = 0) {
  let cursor = now - 24 * HOUR
  let latest = cursor
  while (cursor <= now) {
    const { times, until } = checks(self, cursor, seed, true)
    for (const t of times) if (t <= now && t > latest) latest = t
    cursor = until
  }
  return latest - 5 * MIN
}

export function eligibleAt(self: TokohId, received: number, seed: number, handoffs = true) {
  return nextCheck(self, received + 5 * MIN, seed, handoffs)
}

// Count parent links across midnight. If moderation or expiry removed context,
// stop here instead of treating a detached reply as a fresh opening.
export function motivation(incoming: NpcComment, thread: NpcComment[], seed: number) {
  let current = incoming
  let depth = 0
  while (current.replyTo) {
    const parent = thread.find((c) => c.id === current.replyTo && c.on === incoming.on)
    if (!parent || ++depth >= 3) return 'end thread'
    current = parent
  }
  const question = incoming.text.includes('?')
  if (
    !question &&
    incoming.text.trim().split(/\s+/).length <= 8 &&
    /^(terima kasih|baiklah|benar[!.,]|sama[- ]sama|jumpa lagi|ok[.! ]|👍)/iu.test(incoming.text.trim())
  )
    return 'acknowledgment'
  const p = [0.8, 0.55, 0.2][depth]! + (question ? 0.15 : 0)
  return draw(seed, 'interest/' + incoming.id) < p ? 'consider reply' : 'read only'
}

// Apply after visibility and ranking, before paying for a model turn. Acknowledged
// comments cannot be re-offered on a later wake or re-roll their probability.
export function consider(d: Decision, rows: NpcItem[], seed = 0): Decision {
  const thread = rows.filter((i): i is NpcComment => i.kind === 'comment')
  const closed = new Set<string>()
  for (const e of d.life.inbox) {
    if (e.kind === 'post' || e.kind === 'story') continue
    const c = thread.find((i) => i.id === e.id)
    if (!c || thread.some((i) => i.replyTo === e.id) || motivation(c, thread, seed) !== 'consider reply') closed.add(e.id)
  }
  const inbox = d.life.inbox.filter((e) => !closed.has(e.id))
  const events = inbox.slice(0, 4)
  const life = { ...d.life, inbox, seen: [...d.life.seen, ...closed] }
  const mode = d.mode === 'wait' ? 'wait' : d.delivery || events.length ? 'react' : d.goal ? 'act' : 'wait'
  return { ...d, life, events, mode }
}
