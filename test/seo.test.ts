import { describe, expect, it } from 'vitest'
import { byUuid, tokoh } from '../src/data/tokoh'
import { streetBySlug } from '../src/data/streets'
import { seo, sitemapXml, streetPage, tokohPage } from '../src/lib/seo'

const canonical = (head: ReturnType<typeof seo>) => head.links.find((l) => l.rel === 'canonical')?.href
const meta = (head: ReturnType<typeof seo>, key: string) =>
  head.meta.find((m) => ('name' in m && m.name === key) || ('property' in m && m.property === key))
const jsonLd = (head: ReturnType<typeof seo>) => head.meta.flatMap((m) => ('script:ld+json' in m ? [m['script:ld+json']] : []))

describe('sitemap', () => {
  it('lists the static pages, every released street and every tokoh by handle, and no upcoming street', () => {
    const locs = [...sitemapXml().matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    expect(locs).toEqual([
      'https://streetgram.liongkj.com/',
      'https://streetgram.liongkj.com/jalan',
      'https://streetgram.liongkj.com/reels',
      'https://streetgram.liongkj.com/kedai',
      'https://streetgram.liongkj.com/jalan/jalan-yap-ah-loy',
      'https://streetgram.liongkj.com/jalan/jalan-p-ramlee',
      'https://streetgram.liongkj.com/jalan/jalan-tun-razak',
      'https://streetgram.liongkj.com/jalan/jalan-chan-sow-lin',
      'https://streetgram.liongkj.com/jalan/jalan-tun-sambanthan',
      'https://streetgram.liongkj.com/jalan/jalan-wu-lien-teh',
      'https://streetgram.liongkj.com/jalan/jalan-leftenan-adnan',
      'https://streetgram.liongkj.com/jalan/jalan-munshi-abdullah',
      'https://streetgram.liongkj.com/jalan/lebuhraya-tun-dr-lim-chong-eu',
      'https://streetgram.liongkj.com/tokoh/yapahloy',
      'https://streetgram.liongkj.com/tokoh/p.ramlee',
      'https://streetgram.liongkj.com/tokoh/tunrazak',
      'https://streetgram.liongkj.com/tokoh/chansowlin',
      'https://streetgram.liongkj.com/tokoh/tunsambanthan',
      'https://streetgram.liongkj.com/tokoh/drwulienteh',
      'https://streetgram.liongkj.com/tokoh/leftenanadnan',
      'https://streetgram.liongkj.com/tokoh/munsyiabdullah',
      'https://streetgram.liongkj.com/tokoh/drlimchongeu',
    ])
  })
})

describe('tokoh head', () => {
  it('points the UUID profile URL at the handle URL', () => {
    const head = seo(tokohPage(tokoh[byUuid('b9120274-a3c9-4210-8781-989fc7761407')!]))
    expect(canonical(head)).toBe('https://streetgram.liongkj.com/tokoh/yapahloy')
    expect(meta(head, 'og:url')).toEqual({ property: 'og:url', content: 'https://streetgram.liongkj.com/tokoh/yapahloy' })
    expect(head.meta[0]).toEqual({ title: 'Siapa Yap Ah Loy? Tokoh di Sebalik Jalan Yap Ah Loy' })
    expect(meta(head, 'og:image')).toEqual({ property: 'og:image', content: 'https://streetgram.liongkj.com/img/reel-yap.jpg' })
    expect(jsonLd(head)[0]).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: 'https://streetgram.liongkj.com/tokoh/yapahloy',
      inLanguage: 'ms',
      mainEntity: { '@type': 'Person', name: 'Yap Ah Loy', description: 'Kapitan Cina ketiga Kuala Lumpur, 1868.' },
    })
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
    expect(article.about[1]).toEqual({ '@type': 'Person', name: 'Chan Sow Lin', description: 'Pembuka kilang besi Chop Mee Lee.' })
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
      'Seniman Agung. Dalam filem pertama arahannya, Penarek Becha (1955), P. Ramlee menjadikan seorang penarik beca sebagai hero. Akaun fiksyen, fakta bersumber.',
    )
  })
  it('keeps an upcoming street out of the index', () => {
    const head = seo(streetPage(streetBySlug('jalan-raja-chulan')!))
    expect(head.meta[0]).toEqual({ title: 'Jalan Raja Chulan: Kisah Nama Jalan, Akan Datang' })
    expect(meta(head, 'robots')).toEqual({ name: 'robots', content: 'noindex' })
    expect(jsonLd(head)).toEqual([])
  })
})
