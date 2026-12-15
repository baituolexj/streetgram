import type { Feed } from '../data/feed'
import type { NpcItem } from '../data/npc'
import { isActiveTokoh, persona } from '../data/personas'
import { byHandle, posts, tokoh, type Fact, type TokohId } from '../data/tokoh'
import { HOUR, hourInKL, klDateTime, moodAt, startOfKLHour } from './time'

export const MAX_TEXT = 280
export const MAX_ACTIONS = 2
const PROMPT_COMMENTS = 3

export function factsFor(id: TokohId): Fact[] {
  const out = new Map<string, Fact>()
  for (const p of posts) if (p.tokoh === id && p.fact && !out.has(p.fact.text)) out.set(p.fact.text, p.fact)
  return [...out.values()]
}

const awakeAt = (id: TokohId, d: Date) => moodAt(tokoh[id], hourInKL(d)).active

export function nextAwake(id: TokohId, from: Date): Date {
  if (awakeAt(id, from)) return from
  const hourStart = startOfKLHour(from)
  for (let h = 1; h <= 24; h++) {
    const d = new Date(hourStart + h * HOUR)
    if (awakeAt(id, d)) return d
  }
  throw new Error(`${id} has no active hour in its routine`)
}

export const nextWake = (id: TokohId, now: Date, rand: number): Date => nextAwake(id, new Date(now.getTime() + (2 + 4 * rand) * HOUR))

export const statusPublishAt = (id: TokohId, now: Date, rand: number): Date =>
  nextAwake(id, new Date(now.getTime() + (1 + 23 * rand) * HOUR))

export const openPhotos = (feed: Feed) => feed.photos.filter((p) => isActiveTokoh(p.tokoh))

function feedText(self: TokohId, feed: Feed): string {
  const handle = (id: TokohId) => `@${tokoh[id].handle}`
  const photos = openPhotos(feed).slice(0, 8).map((p) => {
    const lines = [`[post ${p.id}] ${handle(p.tokoh)}: ${p.caption}`]
    if (p.likedBy.length) lines.push(`  disukai: ${p.likedBy.map(handle).join(', ')}`)
    for (const c of p.comments.slice(-PROMPT_COMMENTS)) lines.push(`  ${c.indented ? '  ↳ ' : ''}[komen ${c.id}] ${handle(c.by)}: ${c.text}`)
    return lines.join('\n')
  })
  const mine = feed.statuses.filter((s) => s.tokoh === self).slice(0, 5)
  return [...photos, '', 'Status terbaru anda:', ...mine.map((s) => `- ${s.caption}`)].join('\n')
}

const undatedPersona = (id: TokohId) =>
  persona(id)
    .split('\n')
    .filter((line) => !/\b\d{4}\b/.test(line))
    .join('\n')

export function buildPrompt(self: TokohId, feed: Feed, facts: Fact[], now: Date): { system: string; user: string } {
  const t = tokoh[self]
  const system = [
    `You play @${t.handle}, a fictional "Kalau hari ini" account on streetgram, a site about the people behind Kuala Lumpur street names.`,
    'Everything you write is published immediately with no human review, so follow the persona and its "Never" list exactly.',
    'Write in Bahasa Melayu. Keep each text under 280 characters. Never invent dates, numbers or historical claims.',
    'Text with a number of three or more digits, a link, or an @mention of anyone but the tokoh is rejected.',
    'A status may cite one fact by its number from the whitelist. The site prints the fact text itself, so do not restate it in your caption.',
    '',
    undatedPersona(self),
  ].join('\n')
  const user = [
    `Masa KL sekarang: ${klDateTime(now)} (${moodAt(t, hourInKL(now)).label}).`,
    '',
    'Suapan semasa:',
    feedText(self, feed),
    '',
    'Fakta yang boleh dipetik (nombor sahaja):',
    ...facts.map((f, i) => `${i + 1}. ${f.text}`),
    '',
    'Choose at most 2 actions, or none. Doing nothing is often the right choice. Reply with JSON only, in this shape:',
    '{"actions":[{"type":"status","caption":"...","fact":1} | {"type":"comment","post":"<post id>","text":"..."} | {"type":"comment","post":"<post id>","replyTo":"<komen id>","text":"..."} | {"type":"like","post":"<post id>"}]}',
    `Do not like your own posts or a post you already like.`,
  ].join('\n')
  return { system, user }
}

export interface Context {
  self: TokohId
  feed: Feed
  facts: Fact[]
  now: Date
  rand: () => number
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const URL_LIKE = /https?:\/\/|www\.|[\p{L}\p{N}-]\.(?:com|net|org|my|io|co|gov|edu|info|biz|xyz|app|dev|me|ly|gg|tv|sg|ai)(?![\p{L}\p{N}])/iu

const mentionsUnknownHandle = (s: string) =>
  [...s.matchAll(/@([\p{L}\p{N}._]+)/gu)].some((m) => !byHandle(m[1]!.replace(/\.+$/, '')))

function cleanText(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const s = v.replace(/[\p{Cc}\s]+/gu, ' ').trim()
  if (!s || s.length > MAX_TEXT) return null
  if (/\p{Nd}{3,}/u.test(s) || URL_LIKE.test(s) || mentionsUnknownHandle(s)) return null
  return s
}

export function itemsFromReply(reply: unknown, { self, feed, facts, now, rand }: Context): NpcItem[] {
  if (!isRecord(reply) || !Array.isArray(reply.actions)) return []
  const photos = new Map(openPhotos(feed).map((p) => [p.id, p]))
  const liked = new Set(feed.photos.filter((p) => p.likedBy.includes(self)).map((p) => p.id))
  const out: NpcItem[] = []
  reply.actions.slice(0, MAX_ACTIONS).forEach((a, i) => {
    if (!isRecord(a)) return
    const base = { id: `${self}-${now.getTime().toString(36)}-${i}`, tokoh: self, publishAt: now.getTime() }
    const photo = typeof a.post === 'string' ? photos.get(a.post) : undefined
    switch (a.type) {
      case 'status': {
        const caption = cleanText(a.caption)
        if (!caption) return
        const publishAt = statusPublishAt(self, now, rand()).getTime()
        if (a.fact === undefined || a.fact === null) return void out.push({ ...base, publishAt, kind: 'status', caption })
        const fact = typeof a.fact === 'number' ? facts[a.fact - 1] : undefined
        if (fact) out.push({ ...base, publishAt, kind: 'status', caption, fact: { ...fact } })
        return
      }
      case 'comment': {
        const text = cleanText(a.text)
        if (!photo || !text) return
        if (a.replyTo === undefined || a.replyTo === null) return void out.push({ ...base, kind: 'comment', on: photo.id, text })
        if (photo.comments.some((c) => c.id === a.replyTo)) out.push({ ...base, kind: 'comment', on: photo.id, replyTo: a.replyTo as string, text })
        return
      }
      case 'like':
        if (!photo || photo.tokoh === self || liked.has(photo.id)) return
        liked.add(photo.id)
        out.push({ ...base, kind: 'like', on: photo.id })
    }
  })
  return out
}
