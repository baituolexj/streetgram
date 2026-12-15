// Pure helpers for syncing the channel's Shorts to tokoh. No network here, so tests can run them.

export interface Video {
  id: string
  title: string
  published: string
}
export interface ReelLink {
  id: string
  url: string
  title: string
  published: string
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const decode = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) =>
    e[0] === '#' ? String.fromCodePoint(parseInt(e.slice(e[1] === 'x' ? 2 : 1), e[1] === 'x' ? 16 : 10)) : (ENTITIES[e] ?? m),
  )

/** YouTube's public channel feed: https://www.youtube.com/feeds/videos.xml?channel_id=UC… */
export const feedUrl = (channelId: string) => `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`

export const validChannelId = (id: string) => /^UC[A-Za-z0-9_-]{22}$/.test(id)

export function parseFeed(xml: string): Video[] {
  const out: Video[] = []
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1]
    const id = e.match(/<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>/)?.[1]
    const title = e.match(/<title>([\s\S]*?)<\/title>/)?.[1]
    const published = e.match(/<published>([^<]+)<\/published>/)?.[1]
    if (id && title && published) out.push({ id, title: decode(title).trim(), published })
  }
  return out
}

const norm = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/**
 * Which tokoh a video is about, from its title or hashtags.
 * "Jalan Yap Ah Loy | Siapa dia?" and "#JalanYapAhLoy" both match Yap Ah Loy.
 */
export function matchTokoh(title: string, tokoh: { handle: string; name: string }[]): string | null {
  const t = ` ${norm(title)} `
  const squashed = t.replace(/ /g, '')
  for (const k of tokoh) {
    const name = norm(k.name)
    if (t.includes(` ${name} `) || squashed.includes(name.replace(/ /g, ''))) return k.handle
  }
  return null
}

/** Newest matching video per tokoh handle. */
export function reelsFromFeed(videos: Video[], tokoh: { handle: string; name: string }[]): Record<string, ReelLink> {
  const out: Record<string, ReelLink> = {}
  for (const v of [...videos].sort((a, b) => a.published.localeCompare(b.published))) {
    const h = matchTokoh(v.title, tokoh)
    if (h) out[h] = { id: v.id, url: `https://www.youtube.com/shorts/${v.id}`, title: v.title, published: v.published }
  }
  return out
}
