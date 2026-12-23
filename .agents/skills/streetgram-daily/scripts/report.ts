// What the daily run has to do. Reads public pages and repo data only, and changes nothing.
import { activeTokoh } from '../../../../src/data/personas'
import { streets } from '../../../../src/data/streets'
import { tokoh, tokohList, type TokohId } from '../../../../src/data/tokoh'
import { siteOrigin } from '../../../../src/lib/site'
import { sitemapPaths } from '../../../../src/lib/sitemap'
import { feedUrl, matchTokoh, parseFeed, type Video } from '../../../../src/lib/youtube'
import { ytId } from '../../../../src/lib/yt'

const research = import.meta.glob<string>('/docs/npc-agents/research/*.md', { query: '?raw', import: 'default', eager: true })

/** The `NPC decision:` line of each research file that has one. */
export const npcDecisions = new Map(
  Object.entries(research).flatMap(([path, text]) => {
    const line = text.replace(/<!--[\s\S]*?-->/g, '').match(/^NPC decision: (yes|no) \((?:(\d) points?|[a-z ]+)\)$/m)
    if (!line && /^NPC decision:/m.test(text)) throw new Error(`${path}: cannot read the "NPC decision:" line`)
    return line ? [[path.slice(path.lastIndexOf('/') + 1, -3), { npc: line[1] === 'yes', points: line[2] ? Number(line[2]) : undefined }] as const] : []
  }),
)

const CHANNEL = 'UCZP0cMiZar-BivZEi44_f-A'

export type Work =
  | { state: 'unlinked' }
  | { state: 'no-street' | 'no-persona' | 'done'; tokoh: TokohId }
export type Short = Video & { episode: number; work: Work }

interface Site {
  reels: Record<TokohId, string | undefined>
  streets: ReadonlySet<TokohId>
  personas: ReadonlySet<TokohId>
  /** Tokoh whose score says they get pages but no NPC. */
  pagesOnly: ReadonlySet<TokohId>
}

const repo: Site = {
  reels: Object.fromEntries(tokohList.map((t) => [t.id, t.reel.youtube])) as Site['reels'],
  streets: new Set(streets.flatMap((s) => (s.tokoh && !s.soon ? [s.tokoh] : []))),
  personas: new Set(activeTokoh),
  pagesOnly: new Set(tokohList.map((t) => t.id).filter((id) => npcDecisions.get(id)?.npc === false)),
}

/** Released episodes, oldest first, each with what the site still lacks for it. */
export function shortsQueue(videos: Video[], site: Site = repo): Short[] {
  const work = (v: Video): Work => {
    const id =
      tokohList.find((t) => ytId(site.reels[t.id] ?? '') === v.id)?.id ??
      tokohList.find((t) => t.handle === matchTokoh(v.title, tokohList))?.id
    if (!id) return { state: 'unlinked' }
    if (!site.streets.has(id)) return { state: 'no-street', tokoh: id }
    return { state: site.personas.has(id) || site.pagesOnly.has(id) ? 'done' : 'no-persona', tokoh: id }
  }
  return videos
    .flatMap((v) => {
      const episode = v.title.match(/Jalan Malaysia (\d+)\s*$/)?.[1]
      return episode ? [{ ...v, episode: Number(episode), work: work(v) }] : []
    })
    .sort((a, b) => a.episode - b.episode)
}

/** Released Shorts whose street page is up but whose YouTube description does not link to it. */
export function missingLinks(feed: string, queue: Short[], live: string[]): { short: Short; street: string }[] {
  return queue.flatMap((short) => {
    const slug = short.work.state === 'unlinked' ? undefined : tokoh[short.work.tokoh].street
    const street = `${siteOrigin}/jalan/${slug}`
    const entry = feed.split('<entry>').find((e) => e.includes(`<yt:videoId>${short.id}<`)) ?? ''
    return live.includes(street) && !entry.includes(street) ? [{ short, street }] : []
  })
}

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))?.[1]
const tags = (html: string, name: string) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? []

export interface PageCheck {
  url: string
  title: string
  description: string
  image: string
  problems: string[]
}

export function checkPage(url: string, html: string): PageCheck {
  const meta = (key: string) =>
    tags(html, 'meta').filter((t) => attr(t, 'name') === key || attr(t, 'property') === key).map((t) => attr(t, 'content') ?? '')
  const titles = [...html.matchAll(/<title[^>]*>([^<]*)<\/title>/gi)].map((m) => m[1].trim())
  const canonical = tags(html, 'link').filter((t) => attr(t, 'rel') === 'canonical').map((t) => attr(t, 'href'))
  const jsonLd = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1])
  const description = meta('description')
  const image = meta('og:image')
  const problems: string[] = []
  if (titles.length !== 1 || !titles[0]) problems.push(`${titles.length} title tags`)
  else if (titles[0].length > 60) problems.push(`title is ${titles[0].length} characters`)
  if (description.length !== 1 || !description[0]) problems.push(`${description.length} descriptions`)
  else if (description[0].length < 50 || description[0].length > 160) problems.push(`description is ${description[0].length} characters`)
  if (canonical.length !== 1 || new URL(canonical[0] ?? '', url).href !== new URL(url).href) problems.push(`canonical is ${canonical.join(', ') || 'missing'}`)
  if (meta('robots').some((r) => /noindex/i.test(r))) problems.push('noindex on a sitemap page')
  if (!image[0]) problems.push('no og:image')
  if (tags(html, 'h1').length !== 1) problems.push(`${tags(html, 'h1').length} h1 tags`)
  for (const j of jsonLd) {
    try {
      JSON.parse(j)
    } catch {
      problems.push('JSON-LD does not parse')
    }
  }
  return { url, title: titles[0] ?? '', description: description[0] ?? '', image: image[0] ?? '', problems }
}

async function get(url: string): Promise<Response> {
  return fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15_000), headers: { 'user-agent': 'streetgram-daily' } })
}

async function text(url: string): Promise<string> {
  const res = await get(url)
  if (res.status !== 200) throw new Error(`${url} answered ${res.status}`)
  return res.text()
}

async function eachOf<A, B>(items: A[], limit: number, run: (item: A) => Promise<B>): Promise<B[]> {
  const out: B[] = []
  let next = 0
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const i = next++
        out[i] = await run(items[i])
      }
    }),
  )
  return out
}

function repeated(pages: PageCheck[], key: 'title' | 'description'): string[] {
  const seen = new Map<string, string[]>()
  for (const p of pages) if (p[key]) seen.set(p[key], [...(seen.get(p[key]) ?? []), p.url])
  return [...seen].filter(([, urls]) => urls.length > 1).map(([value, urls]) => `same ${key} on ${urls.join(' and ')}: ${value}`)
}

async function audit(urls: string[]): Promise<{ pages: PageCheck[]; problems: string[] }> {
  const failed = (url: string, e: unknown): PageCheck => ({ url, title: '', description: '', image: '', problems: [e instanceof Error ? e.message : String(e)] })
  const pages = await eachOf(urls, 6, (url) => text(url).then((html) => checkPage(url, html), (e) => failed(url, e)))
  const images = [...new Set(pages.map((p) => p.image).filter(Boolean))]
  const broken = await eachOf(images, 6, async (src) => {
    const res = await get(src).catch(() => null)
    const ok = res?.status === 200 && res.headers.get('content-type')?.startsWith('image/')
    await res?.body?.cancel()
    return ok ? [] : [`og:image ${src} answered ${res?.status ?? 'nothing'}`]
  })
  return {
    pages,
    problems: [...pages.flatMap((p) => p.problems.map((x) => `${p.url}: ${x}`)), ...broken.flat(), ...repeated(pages, 'title'), ...repeated(pages, 'description')],
  }
}

/** Sitemap URLs with no line yet in the indexing log (`<date> <url>` per line). */
export const notRequested = (urls: string[], log: string): string[] => {
  const asked = new Set(log.split('\n').map((l) => l.trim().split(/\s+/)[1]))
  return urls.filter((u) => !asked.has(u))
}

export async function report(indexingLog: string): Promise<string> {
  const [feed, sitemap] = await Promise.all([text(feedUrl(CHANNEL)), text(`${siteOrigin}/sitemap.xml`)])
  const queue = shortsQueue(parseFeed(feed))
  const live = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  const wanted = sitemapPaths().map((p) => siteOrigin + p)
  const { pages, problems } = await audit(live)
  const todo = queue.filter((s) => s.work.state !== 'done')
  const drift = [...wanted.filter((u) => !live.includes(u)).map((u) => `not live yet: ${u}`), ...live.filter((u) => !wanted.includes(u)).map((u) => `live but not in this checkout: ${u}`)]
  const section = (name: string, lines: string[]) => `## ${name}: ${lines.length}\n${lines.map((l) => `- ${l}`).join('\n')}`.trim()
  return [
    `Released episodes in the channel feed: ${queue.length}. Tokoh: ${tokohList.length}. With a persona: ${activeTokoh.length}. Pages checked: ${pages.length}.`,
    section('Shorts to publish on the site', todo.map((s) => `ep ${s.episode} · ${s.work.state}${s.work.state === 'unlinked' ? '' : ` (${tokoh[s.work.tokoh].name})`} · ${s.title} · https://www.youtube.com/shorts/${s.id}`)),
    section('Shorts without their street link', missingLinks(feed, queue, live).map(({ short, street }) => `ep ${short.episode} · ${short.id} · ${street}`)),
    section('SEO problems', problems),
    section('Sitemap differs from this checkout', drift),
    section('Indexing not requested yet', notRequested(live, indexingLog)),
  ].join('\n\n')
}
