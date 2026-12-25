import { describe, expect, it } from 'vitest'
import { data } from '../src/data/episodes'
import { tokoh } from '../src/data/tokoh'
import { streetBySlug } from '../src/data/streets'
import { seo, streetPage, tokohPage } from '../src/lib/seo'

const canonical = (head: ReturnType<typeof seo>) => head.links.find((l) => l.rel === 'canonical')?.href
const meta = (head: ReturnType<typeof seo>, key: string) =>
  head.meta.find((m) => ('name' in m && m.name === key) || ('property' in m && m.property === key))
const jsonLd = (head: ReturnType<typeof seo>) => head.meta.flatMap((m) => ('script:ld+json' in m ? [m['script:ld+json']] : []))

describe('tokoh head', () => {
  it('points the handle profile URL at the UUID URL the sitemap lists', () => {
    const head = seo(tokohPage(tokoh.yap))
    expect(canonical(head)).toBe('https://streetgram.liongkj.com/tokoh/b9120274-a3c9-4210-8781-989fc7761407')
    expect(meta(head, 'og:url')).toEqual({ property: 'og:url', content: 'https://streetgram.liongkj.com/tokoh/b9120274-a3c9-4210-8781-989fc7761407' })
    expect(head.meta[0]).toEqual({ title: 'Diari Fiksyen Yap Ah Loy (@yapahloy)' })
    expect(meta(head, 'og:image')).toEqual({ property: 'og:image', content: 'https://streetgram.liongkj.com/img/reel-yap.jpg' })
    expect(jsonLd(head)[0]).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: 'https://streetgram.liongkj.com/tokoh/b9120274-a3c9-4210-8781-989fc7761407',
      inLanguage: 'ms',
      mainEntity: { '@type': 'Person', name: 'Yap Ah Loy', description: 'Kapitan Cina ketiga Kuala Lumpur, 1868.' },
    })
  })
  it('leaves the "Siapa X?" search to the street page', () => {
    for (const t of Object.values(tokoh)) {
      expect(tokohPage(t).title).not.toContain('Siapa')
      expect(tokohPage(t).title.length).toBeLessThanOrEqual(60)
      expect(streetPage(streetBySlug(t.street)!).title).toContain(`Siapa ${t.name}?`)
    }
  })
  it('says the profile is fictional within the description length', () => {
    for (const t of Object.values(tokoh)) {
      const { description } = tokohPage(t)
      expect(description.endsWith('Akaun fiksyen, fakta bersumber.')).toBe(true)
      expect(description.length).toBeLessThanOrEqual(160)
    }
  })
})

describe('street head', () => {
  it('asks who the street is named after, with an absolute cover image and geo', () => {
    const head = seo(streetPage(streetBySlug('jalan-chan-sow-lin')!))
    expect(head.meta[0]).toEqual({ title: 'Jalan Chan Sow Lin: Siapa Chan Sow Lin? Sejarah Nama Jalan' })
    expect(canonical(head)).toBe('https://streetgram.liongkj.com/jalan/jalan-chan-sow-lin')
    expect(meta(head, 'og:image')).toEqual({ property: 'og:image', content: 'https://streetgram.liongkj.com/img/wide/street-chan.jpg' })
    expect(meta(head, 'robots')).toBeUndefined()
    const [article, crumbs] = jsonLd(head) as Array<Record<string, any>>
    expect(article.about[0].geo).toEqual({ '@type': 'GeoCoordinates', latitude: 3.1283, longitude: 101.7153 })
    expect(article.about[1]).toEqual({
      '@type': 'Person',
      name: 'Chan Sow Lin',
      description: 'Pembuka kilang besi Chop Mee Lee.',
      sameAs: 'https://www.wikidata.org/wiki/Q97189166',
    })
    expect(article.publisher.sameAs).toEqual([
      'https://www.youtube.com/@liongkhaijiet5014',
      'https://www.instagram.com/duluiwas/',
    ])
    expect(article.datePublished).toBe('2026-12-16')
    expect(article.dateModified >= '2026-12-25').toBe(true)
    expect(article.citation.map((c: { url: string }) => c.url)).toEqual(data.episodes.find((e) => e.id === 'chan')!.sources.map((s) => s.href))
    expect(crumbs.itemListElement.map((i: { item: string }) => i.item)).toEqual([
      'https://streetgram.liongkj.com/',
      'https://streetgram.liongkj.com/jalan',
      'https://streetgram.liongkj.com/jalan/jalan-chan-sow-lin',
    ])
  })
  it('fills the description from sourced sentences without repeating one', () => {
    expect(streetPage(streetBySlug('jalan-p-ramlee')!).description).toBe(
      'Jalan P. Ramlee dinamakan sempena P. Ramlee. Seniman Agung. Dahulu jalan ini dikenali sebagai Jalan Parry. Lahir di Pulau Pinang pada 1929.',
    )
    expect(tokohPage(tokoh.ramlee).description).toBe(
      'Profil rekaan oleh Jalan Malaysia untuk memperkenalkan kisah P. Ramlee. Seniman Agung. Akaun fiksyen, fakta bersumber.',
    )
  })
  it('keeps an upcoming street out of the index', () => {
    const head = seo(streetPage(streetBySlug('jalan-raja-chulan')!))
    expect(head.meta[0]).toEqual({ title: 'Jalan Raja Chulan: Kisah Nama Jalan, Akan Datang' })
    expect(meta(head, 'robots')).toEqual({ name: 'robots', content: 'noindex' })
    expect(jsonLd(head)).toEqual([])
  })
})
