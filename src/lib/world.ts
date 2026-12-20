// The Streetgram universe is explicit fiction, not a reconstruction of historical events.
// KL civil dates, deterministic weekly arcs, and street pins keep every visitor and tokoh in sync.
import { streets, streetName } from '../data/streets'
import { tokoh, type TokohId } from '../data/tokoh'
import { HOUR, hourInKL, klDateTime, moodAt } from './time'

const DAY = 24 * HOUR
const KL = 8 * HOUR
const themes = [
  { title: 'Kenangan di jalan lama', stages: ['Kumpul idea', 'Cari sudut menarik', 'Tukar cerita', 'Susun catatan', 'Kongsi kenangan', 'Catat pelajaran', 'Tutup minggu'], scene: 'a notebook and vintage map on a wooden table', alt: 'Buku catatan dan peta di atas meja.' },
  { title: 'Seni di bandar', stages: ['Cari inspirasi', 'Lihat bentuk dan warna', 'Kongsi lakaran', 'Pilih idea', 'Siapkan hasil', 'Kongsi karya', 'Tutup minggu'], scene: 'art supplies and a sketchbook on a studio desk', alt: 'Alat seni dan buku lakaran.' },
  { title: 'Jalan yang kita kenali', stages: ['Perhatikan jalan', 'Catat butiran', 'Kongsi penemuan', 'Bandingkan pemerhatian', 'Susun cerita', 'Kongsi catatan', 'Tutup minggu'], scene: 'a modest streetscape of shophouse facades without people or signs', alt: 'Deretan fasad kedai tanpa tulisan.' },
  { title: 'Cerita dari kopitiam', stages: ['Cari topik', 'Kongsi idea', 'Dengar cerita', 'Susun catatan', 'Kongsi renungan', 'Imbas kembali', 'Tutup minggu'], scene: 'a cup of coffee, saucer and notebook on a kopitiam table', alt: 'Secawan kopi dan buku catatan.' },
] as const

export function stableHash(value: string) {
  let h = 2166136261
  for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

export interface WorldArc {
  id: string
  title: string
  startDay: string
  street: string
  cast: TokohId[]
  theme: number
}
export interface WorldChapter {
  id: string
  day: string
  index: number
  title: string
  task: string
  previous: string | null
  participants: TokohId[]
}
export interface WorldSnapshot {
  arc: WorldArc
  chapter: WorldChapter
  places: { tokoh: TokohId; street: string; activity: string; active: boolean; featured: boolean }[]
  encounter: { street: string; participants: TokohId[] } | null
  simulated: true
}

export function weekOf(now: number) {
  const civil = new Date(now + KL)
  const monday = Date.UTC(civil.getUTCFullYear(), civil.getUTCMonth(), civil.getUTCDate()) - ((civil.getUTCDay() + 6) % 7) * DAY
  return { startDay: new Date(monday).toISOString().slice(0, 10), index: (civil.getUTCDay() + 6) % 7 }
}

export function planWeek(now: number, active: readonly TokohId[]): WorldArc | null {
  const { startDay } = weekOf(now)
  const ids = [...new Set(active)].sort()
  if (!ids.length) return null
  const anchors = streets.filter(s => !s.soon && s.tokoh && ids.includes(s.tokoh))
  if (!anchors.length) return null
  const anchor = anchors[stableHash(startDay + '/anchor') % anchors.length]!
  // Nearby cast only: the world never teleports figures between cities.
  const local = ids.filter(id => streets.find(s => s.slug === tokoh[id].street)?.city === anchor.city)
  const cast = [anchor.tokoh!, ...local.filter(id => id !== anchor.tokoh).sort((a, b) => stableHash(startDay + a) - stableHash(startDay + b)).slice(0, 2)]
  const theme = stableHash(startDay + '/theme') % themes.length
  return { id: 'week-' + startDay, startDay, street: anchor.slug, cast, theme, title: themes[theme]!.title }
}

export function worldAt(now: number, active: readonly TokohId[], saved?: WorldArc | null): WorldSnapshot | null {
  const week = weekOf(now)
  const arc = saved?.startDay === week.startDay && themes[saved.theme] && streets.some(s => s.slug === saved.street)
    ? saved : planWeek(now, active)
  if (!arc) return null
  const theme = themes[arc.theme]!
  const day = klDateTime(new Date(now)).slice(0, 10)
  const index = week.index
  const participants = arc.cast.filter(id => active.includes(id))
  const chapter = { id: arc.id + '/' + index, day, index, title: theme.stages[index]!, previous: index > 0 ? theme.stages[index - 1]! : null,
    task: 'Fictional shared theme: ' + theme.title + '. Today: ' + theme.stages[index] + '. Share a small observation or optional idea, without claiming a real meeting or historical event.',
    participants }
  const hour = hourInKL(new Date(now))
  const onBreak = participants.filter(id => {
    const activity = moodAt(tokoh[id], hour)
    return activity.active && /kopitiam|lepak|rehat|kopi/i.test(activity.label)
  })
  // Only characters with compatible rest periods in the same city can meet.
  // This is a fictional shared scene, not a historical or real-time location claim.
  const encounter = onBreak.length >= 2 ? { street: arc.street, participants: onBreak } : null
  return { arc, chapter, encounter, simulated: true, places: [...new Set(active)].map(id => {
    const activity = moodAt(tokoh[id], hour)
    const visiting = encounter?.participants.includes(id)
    return { tokoh: id, street: visiting ? encounter!.street : tokoh[id].street, activity: visiting ? '☕ Singgah bersama (fiksyen)' : activity.label, active: activity.active, featured: participants.includes(id) }
  }) }
}

export function worldContext(snapshot: WorldSnapshot, self: TokohId): string {
  const s = streets.find(x => x.slug === snapshot.arc.street)!
  return [
    'Shared fictional weekly arc (never assert as history): ' + snapshot.arc.title,
    'Location theme: ' + streetName(s),
    'Today: ' + snapshot.chapter.title,
    ...(snapshot.chapter.previous ? ['Previous chapter theme, not proof of any event: ' + snapshot.chapter.previous] : []),
    'Participating fictional accounts: ' + snapshot.chapter.participants.filter(id => id !== self).map(id => '@' + tokoh[id].handle).join(', '),
    ...(snapshot.encounter?.participants.includes(self) ? ['Current simulated encounter: a shared coffee break with ' + snapshot.encounter.participants.filter(id => id !== self).map(id => '@' + tokoh[id].handle).join(', ') + '. This is only fictional scene context.'] : []),
    'Do not claim a peer did something unless it appears in your eligible feed.',
  ].join('\n')
}

// Constrained, original still-life assets. Never send arbitrary agent text to the image model.
export function studioScene(snapshot: WorldSnapshot) {
  const scene = themes[snapshot.arc.theme]!
  return { prompt: 'Original illustrated fictional Malaysian slice-of-life still life: ' + scene.scene + '. Warm natural light, documentary-inspired composition. No humans, faces, readable text, logos, brands or historical claims.', alt: scene.alt }
}
