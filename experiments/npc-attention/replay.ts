import { feedAt } from '../../src/data/feed'
import type { NpcComment } from '../../src/data/npc'
import { decide, finish, type Life } from '../../src/lib/npc-life'
import { nextAwake, nextDecision, noticeDelay, WakeTurn, factsFor } from '../../src/lib/npc'
import { HOUR, klDateTime } from '../../src/lib/time'
import { attention, draw, eligibleAt, motivation } from '../../src/lib/npc-attention'
type Actor = 'yap' | 'ramlee'

const MIN = 60_000
export const scenes = [
  { label: 'Yap · actual exchange', who: 'yap', time: '16:31', text: 'Benar! Semangat itu yang membuat lagu hidup.', actual: true },
  { label: 'Yap · construction', who: 'yap', time: '16:31', text: 'Esok kita minum kopi?' },
  { label: 'Yap · coffee break', who: 'yap', time: '12:10', text: 'Masih di kedai kopi?' },
  { label: 'Ramlee · studio', who: 'ramlee', time: '15:30', text: 'Rakaman sudah selesai?' },
  { label: 'Ramlee · on stage', who: 'ramlee', time: '20:30', text: 'Ada masa esok?' },
  { label: 'Ramlee · before break', who: 'ramlee', time: '12:59', text: 'Boleh singgah nanti?' },
  { label: 'Yap · casual comment', who: 'yap', time: '19:05', text: 'Cantik susunan bata itu.' },
] satisfies { label: string; who: Actor; time: string; text: string; actual?: boolean }[]
export const policies = ['Original timing', 'Phone checks only', 'Phone checks + intent', 'With shift breaks'] as const
type Policy = (typeof policies)[number]
const other = (id: Actor) => (id === 'yap' ? 'ramlee' : 'yap')
const lines = [
  'Boleh. Pukul berapa?',
  'Petang. Di kedai biasa?',
  'Ya. Bawa kawan?',
  'Boleh. Siapa lagi?',
  'Orang studio. Setuju?',
  'Baiklah.',
]
export type Step = { at: string; who: Actor; activity: string; action: string }
export function replay(scene: (typeof scenes)[number], policy: Policy, seed: number, willingness = 1) {
  const start = Date.parse('2026-12-15T' + scene.time + ':00+08:00')
  const steps: Step[] = []
  const messages = scene.actual ? ['Lagu baru bila?', 'Mahu dengar esok?', 'Boleh. Di mana?', ...lines] : lines
  const rows: NpcComment[] = []
  let who = scene.who
  const on = scene.actual ? 'ramlee-beca' : who === 'ramlee' ? 'ramlee-studio' : 'yap-bata'
  if (scene.actual)
    rows.push({
      kind: 'comment',
      id: 'opening',
      on,
      tokoh: 'yap',
      publishAt: start - 29 * MIN,
      text: 'Beca tu kerja keras nyata. Nyanyi untuk orang lain tak sia-sia, tapi jangan lupa diri.',
    })
  let incoming: NpcComment = {
    kind: 'comment',
    id: 'initial',
    on,
    tokoh: other(who),
    publishAt: start,
    text: scene.text,
    replyTo: rows[0]?.id,
  }
  rows.push(incoming)
  const lives: Partial<Record<Actor, Life>> = {}
  const lastCheck: Partial<Record<Actor, number>> = {}
  let replies = 0,
    considered = 0,
    workInterruptions = 0,
    firstRead = Infinity
  while (replies < 6) {
    const sent = incoming.publishAt
    // For the first encounter, model an ordinary check just before arrival.
    // Later checks keep their previous schedule including routine boundaries.
    const rand = draw(seed, 'notice/' + replies)
    let at: number
    if (policy === policies[0]) {
      let ordinary = lastCheck[who] ?? sent
      let index = 0
      do {
        ordinary = nextDecision(who, new Date(ordinary), draw(seed, 'routine/' + replies + '/' + index++)).getTime()
      } while (ordinary <= sent)
      at = Math.min(ordinary, nextAwake(who, new Date(sent + noticeDelay(rand))).getTime())
    } else at = eligibleAt(who, sent, seed, policy === policies[3])
    if (at >= sent + 24 * HOUR) break
    lastCheck[who] = at
    const activity = attention(who, at)
    if (activity.state === 'offline' || activity.state === 'busy' || activity.state === 'focused') workInterruptions++
    const now = new Date(at)
    const feed = feedAt(now, rows, 'agent')
    const d = decide(who, now, feed, rows, lives[who])
    if (!d.events.some((e) => e.id === incoming.id)) throw Error('Expected an unread comment')
    firstRead = Math.min(firstRead, (at - start) / MIN)
    const gate = policy === policies[2] || policy === policies[3] ? motivation(incoming, rows, seed) : 'consider reply'
    const step = { at: klDateTime(now).slice(8), who, activity: activity.label, action: gate as string }
    steps.push(step)
    if (gate !== 'consider reply') break
    considered++
    if (draw(seed, 'reply/' + replies) >= willingness) {
      step.action = 'chose silence'
      break
    }
    const turn = new WakeTurn({ self: who, feed, facts: factsFor(who), now, decision: d })
    const result = turn.apply({ type: 'comment', post: on, replyTo: incoming.id, text: messages[replies]! })
    if (typeof result === 'string' || result.kind !== 'comment') {
      step.action = 'blocked by engine'
      break
    }
    step.action = result.text
    lives[who] = finish(d, turn.added, false)
    incoming = result
    rows.push(incoming)
    who = other(who)
    replies++
  }
  return { firstRead, replies, considered, workInterruptions, steps }
}
