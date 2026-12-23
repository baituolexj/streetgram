import { describe, expect, it } from 'vitest'
import { checkPage, missingLinks, notRequested, npcDecisions, shortsQueue } from '../.agents/skills/streetgram-daily/scripts/report'
import { activeTokoh, isActiveTokoh } from '../src/data/personas'
import { tokohList, type TokohId } from '../src/data/tokoh'

const video = (id: string, title: string) => ({ id, title, published: '2026-12-22T12:00:00+00:00' })
const links = { yap: 'https://www.youtube.com/shorts/aaaaaaaaaaa', munshi: 'https://www.youtube.com/shorts/bbbbbbbbbbb' }
const site = {
  reels: Object.fromEntries(tokohList.map((t) => [t.id, links[t.id as keyof typeof links]])) as Record<TokohId, string | undefined>,
  streets: new Set<TokohId>(['yap', 'munshi']),
  personas: new Set<TokohId>(['yap']),
  pagesOnly: new Set<TokohId>(),
}

describe('daily queue', () => {
  it('lists released episodes oldest first with what each still lacks', () => {
    const queue = shortsQueue(
      [
        video('ddddddddddd', 'Siapa tokoh yang belum ada jalan? | Jalan Malaysia 11'),
        video('eeeeeeeeeee', '5 star'),
        video('bbbbbbbbbbb', 'Kota Melaka diletupkan. Siapa budak itu? | Jalan Malaysia 10'),
        video('ccccccccccc', 'Siapa sebenarnya Wu Lien Teh? | Jalan Malaysia 06'),
        video('aaaaaaaaaaa', 'Apa kaitan dengan batu bata? | Jalan Malaysia 01'),
      ],
      site,
    )
    expect(queue.map((s) => [s.episode, s.work])).toEqual([
      [1, { state: 'done', tokoh: 'yap' }],
      [6, { state: 'no-street', tokoh: 'wu' }],
      [10, { state: 'no-persona', tokoh: 'munshi' }],
      [11, { state: 'unlinked' }],
    ])
  })

  it('counts a tokoh scored out of being an NPC as finished', () => {
    const [short] = shortsQueue([video('bbbbbbbbbbb', 'B | Jalan Malaysia 10')], { ...site, pagesOnly: new Set<TokohId>(['munshi']) })
    expect(short.work).toEqual({ state: 'done', tokoh: 'munshi' })
  })

  it('asks for a street link only once the street page is live', () => {
    const queue = shortsQueue([video('aaaaaaaaaaa', 'A | Jalan Malaysia 01'), video('bbbbbbbbbbb', 'B | Jalan Malaysia 10')], site)
    const yap = 'https://streetgram.liongkj.com/jalan/jalan-yap-ah-loy'
    const feed = (text: string) => `<entry><yt:videoId>aaaaaaaaaaa</yt:videoId><media:description>${text}</media:description></entry>`
    expect(missingLinks(feed(''), queue, [yap]).map((m) => m.street)).toEqual([yap])
    expect(missingLinks(feed(yap), queue, [yap])).toEqual([])
    expect(missingLinks(feed(''), queue, [])).toEqual([])
  })

  it('leaves out pages already sent for indexing', () => {
    expect(notRequested(['https://a.test/', 'https://a.test/b'], '2026-12-21 https://a.test/\n')).toEqual(['https://a.test/b'])
  })
})

describe('NPC threshold', () => {
  it('has a recorded decision for every NPC added since the threshold', () => {
    const earlier = ['adnan', 'chan', 'lim', 'munshi', 'ramlee', 'razak', 'sambanthan', 'sybil', 'wu', 'yap']
    expect(activeTokoh.filter((id) => !earlier.includes(id) && !npcDecisions.has(id))).toEqual([])
  })

  it('switches on only tokoh who score 3 or less', () => {
    for (const [id, { npc, points }] of npcDecisions) {
      expect(npc, `${id}: ${points} points`).toBe(points !== undefined && points <= 3)
      expect(isActiveTokoh(id), `${id} persona file`).toBe(npc)
    }
  })
})

describe('page check', () => {
  const url = 'https://streetgram.liongkj.com/jalan'
  const page = (head: string, body = '<h1>Jalan</h1>') => `<html><head>${head}</head><body>${body}</body></html>`
  const good = `<title>Nama Jalan KL</title><meta name="description" content="${'a'.repeat(120)}"/><link rel="canonical" href="${url}"/><meta property="og:image" content="${url}.jpg"/><script type="application/ld+json">{"a":1}</script>`

  it('passes a complete page', () => {
    expect(checkPage(url, page(good)).problems).toEqual([])
  })

  it('names each fault', () => {
    const bad = `<title>${'x'.repeat(61)}</title><link rel="canonical" href="${url}/lain"/><meta name="robots" content="noindex"/><script type="application/ld+json">{</script>`
    expect(checkPage(url, page(bad, '')).problems).toEqual([
      'title is 61 characters',
      '0 descriptions',
      `canonical is ${url}/lain`,
      'noindex on a sitemap page',
      'no og:image',
      '0 h1 tags',
      'JSON-LD does not parse',
    ])
  })
})
