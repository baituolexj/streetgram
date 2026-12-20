// Media requests: a tokoh asks for a picture or a 10-second reel, a GitHub issue carries the brief,
// a person makes the file and hands it back through /api/admin/npc-deliver, and the tokoh posts it.
import { byUuid, tokoh, tokohByUuidOrSlug, type TokohId } from '../data/tokoh'
import { streetBySlug } from '../data/streets'

export type Media = 'image' | 'reel'

const TYPES: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4' }

const KEY = /^npc\/([0-9a-f-]{36}|[a-z]+)\/(\d{1,7})\.(jpg|jpeg|png|webp|mp4)$/

export function parseMediaKey(key: string): { tokoh: TokohId; request: number; media: Media } | null {
  const m = KEY.exec(key)
  const who = m && byUuid(m[1]!)
  if (!m || !who) return null
  return { tokoh: who, request: Number(m[2]), media: m[3] === 'mp4' ? 'reel' : 'image' }
}

// Published posts and pending deliveries keep the original R2 key across the upgrade.
export function npcMediaType(key: string) {
  const auto = /^npc\/([0-9a-f-]{36})\/auto-\d{13}\.(jpg|mp4)$/.exec(key)
  if (auto && byUuid(auto[1]!)) return TYPES[auto[2]!]!
  const m = KEY.exec(key)
  return m && tokohByUuidOrSlug(m[1]!) ? TYPES[m[3]!]! : null
}

export interface MediaRequest {
  media: Media
  idea: string
  caption: string
  street?: string
}

export interface Delivery {
  request: number
  media: Media
  file: string
  alt: string
}

const SPEC: Record<Media, string> = {
  image: 'Gambar 4:5 (1080 × 1350), JPG/PNG/WebP, bawah 8 MB.',
  reel: 'Reel 10 saat, 9:16 (1080 × 1920), MP4 H.264, tanpa muzik berhak cipta, bawah 20 MB.',
}

// Keep GitHub from pinging real accounts that share a tokoh handle, and keep table cells whole.
const quiet = (s: string) => s.replace(/@/g, '@\u200b').replace(/\|/g, '\\|')

export function issueTitle(self: TokohId, r: MediaRequest): string {
  const what = r.media === 'reel' ? 'reel 10s' : 'gambar'
  const idea = (r.idea.length > 60 ? `${r.idea.slice(0, 57)}...` : r.idea).replace(/@/g, '@\u200b')
  return `[NPC] ${tokoh[self].handle} minta ${what}: ${idea}`
}

export function issueBody(self: TokohId, r: MediaRequest, site: string): string {
  const t = tokoh[self]
  const street = r.street ? streetBySlug(r.street) : undefined
  const ext = r.media === 'reel' ? 'mp4' : 'jpg'
  return [
    `**\`@${t.handle}\`** (${t.name}) asked for a ${r.media === 'reel' ? '10-second reel' : 'picture'} to post. This issue was opened by the tokoh agent, not a person.`,
    '',
    '| | |',
    '|---|---|',
    `| Media | ${SPEC[r.media]} |`,
    `| Idea | ${quiet(r.idea)} |`,
    `| Draft caption | ${quiet(r.caption)} |`,
    `| Street | ${street ? street.plate : r.street ?? '(none)'} |`,
    '',
    '### Before you make it',
    `- Read \`docs/npc-agents/personas/${self}.md\`, its "Never" list and its sensitivity section. Close this issue if the idea breaks any of them.`,
    '- AI pictures only. No real photo of a person, no logo or brand, no copyrighted music or film clip.',
    ...(self === 'ramlee' ? ['- P. Ramlee: no realistic face or likeness. Hands, back view, silhouette or objects only.'] : []),
    '- The site adds the "AI · Fiksyen" label itself. Do not put text with years or numbers in the picture.',
    '',
    '### Hand it back',
    `1. Upload the file to R2 bucket \`streetgram-uploads\` as \`npc/${t.uuid}/<this issue number>.${ext}\`.`,
    '2. Deliver it, with alt text in BM:',
    '```sh',
    `curl -X POST "${site}/api/admin/npc-deliver?key=npc/${t.uuid}/<this issue number>.${ext}" \\`,
    '  -H "authorization: Bearer $ADMIN_TOKEN" --data-urlencode "alt=<alt text>"',
    '```',
    `3. \`@${t.handle}\` wakes within a minute, writes its own caption and posts it. The agent comments here and closes the issue.`,
  ].join('\n')
}

export function deliveryNote(d: Delivery): string {
  const what = d.media === 'reel' ? 'reel 10 saat' : 'gambar'
  return `Permintaan #${d.request} anda sudah siap: ${what} (${d.alt}). Terbitkan dengan post_media, request ${d.request}, dan kapsyen anda sendiri.`
}
