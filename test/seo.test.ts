import { describe, expect, it } from 'vitest'
import { data } from '../src/data/episodes'
import { postAt } from '../src/data/feed'
import { tokoh } from '../src/data/tokoh'
import { streetBySlug, streets, type Street } from '../src/data/streets'
import { pathIn } from '../src/lib/locale'
import { aboutPage, postPage, seo, streetIndexPage, streetPage, tokohPage } from '../src/lib/seo'

const canonical = (head: ReturnType<typeof seo>) => head.links.find((l) => l.rel === 'canonical')?.href
const meta = (head: ReturnType<typeof seo>, key: string) =>
  head.meta.find((m) => ('name' in m && m.name === key) || ('property' in m && m.property === key))
const jsonLd = (head: ReturnType<typeof seo>) => head.meta.flatMap((m) => ('script:ld+json' in m ? [m['script:ld+json']] : []))

const upcoming: Street = { slug: 'jalan-contoh', pin: { lat: 3.14, lng: 101.69 }, plate: 'CONTOH', oldName: 'OLD ROAD', near: [], soon: true }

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
    expect(meta(head, 'robots')).toEqual({ name: 'robots', content: 'max-image-preview:large' })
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
  it('names the old Weld Road in the Raja Chulan descriptions', () => {
    const road = streetBySlug('jalan-raja-chulan')!
    expect(streetPage(road).description).toBe(
      'Jalan Raja Chulan dinamakan sempena Raja Chulan. Raja di Hilir Perak yang membela orang Melayu dan orang miskin. Jalan ini dahulu bernama Weld Road.',
    )
    expect(streetPage(road, 'en').description).toBe(
      'Jalan Raja Chulan is named after Raja Chulan. A Perak royal who spoke up for Malays and for the poor. This street used to be Weld Road, or Jalan Weld.',
    )
  })
  it('names Karpal Singh Drive in the Persiaran Karpal Singh descriptions', () => {
    const road = streetBySlug('persiaran-karpal-singh')!
    expect(streetPage(road).description).toBe(
      'Persiaran Karpal Singh dinamakan sempena Karpal Singh. Peguam dan ahli Parlimen yang digelar Harimau Jelutong. Juga dipanggil Karpal Singh Drive.',
    )
    expect(streetPage(road, 'en').description).toBe(
      'Persiaran Karpal Singh is named after Karpal Singh. Lawyer and MP known as the Tiger of Jelutong. This seafront road is also called Karpal Singh Drive.',
    )
  })
  it('gives the earlier name Donald Stephens in the Jalan Tun Fuad Stephens descriptions', () => {
    const road = streetBySlug('jalan-tun-fuad-stephens')!
    expect(streetPage(road).description).toContain('dahulu dikenali sebagai Donald Stephens.')
    expect(streetPage(road, 'en').description).toContain('earlier known as Donald Stephens.')
  })
  it('gives the full name behind the pen name in the Persiaran Zaaba descriptions', () => {
    const road = streetBySlug('persiaran-zaaba')!
    expect(streetPage(road).description).toContain('Pendeta Zainal Abidin Ahmad')
    expect(streetPage(road, 'en').description).toContain('Zainal Abidin Ahmad, the Malay language scholar')
  })
  it('says who Jalan Tun H. S. Lee is named after in both descriptions', () => {
    const road = streetBySlug('jalan-tun-h-s-lee')!
    expect(streetPage(road).description).toContain('Menteri Kewangan pertama Tanah Melayu.')
    expect(streetPage(road, 'en').description).toContain('Malaya’s first Finance Minister.')
  })
  it('says who Jalan Foss is named after in both descriptions', () => {
    const road = streetBySlug('jalan-foss')!
    expect(streetPage(road).description).toContain('Guru besar Pudu English School, 1926 hingga 1942.')
    expect(streetPage(road, 'en').description).toContain('Headmistress of Pudu English School, 1926 to 1942.')
  })
  it('keeps an upcoming street out of the index', () => {
    const head = seo(streetPage(upcoming))
    expect(head.meta[0]).toEqual({ title: 'Jalan Contoh: Kisah Nama Jalan, Akan Datang' })
    expect(meta(head, 'robots')).toEqual({ name: 'robots', content: 'noindex' })
    expect(jsonLd(head)).toEqual([])
  })
})

describe('English pages', () => {
  const open = streets.filter((s) => s.tokoh && !s.soon)
  const alternate = (head: ReturnType<typeof seo>) => head.links.filter((l) => l.rel === 'alternate').map((l) => [l.hrefLang, l.href])

  it('pairs each English street page with its Malay one', () => {
    const [ms, en] = (['ms', 'en'] as const).map((lang) => seo(streetPage(streetBySlug('jalan-yap-ah-loy')!, lang)))
    expect(en.meta[0]).toEqual({ title: 'Jalan Yap Ah Loy: Who Was Yap Ah Loy? KL Street Name History' })
    expect(canonical(en)).toBe('https://streetgram.liongkj.com/en/jalan/jalan-yap-ah-loy')
    expect(alternate(en)).toEqual([
      ['ms', 'https://streetgram.liongkj.com/jalan/jalan-yap-ah-loy'],
      ['en', 'https://streetgram.liongkj.com/en/jalan/jalan-yap-ah-loy'],
      ['x-default', 'https://streetgram.liongkj.com/en/jalan/jalan-yap-ah-loy'],
    ])
    expect(alternate(ms)).toEqual(alternate(en))
    expect(meta(en, 'og:locale')).toEqual({ property: 'og:locale', content: 'en_GB' })
    expect((jsonLd(en)[0] as Record<string, unknown>).inLanguage).toBe('en')
  })
  it('gives every page its own title and description within the length search shows', () => {
    const pages = (['ms', 'en'] as const).flatMap((lang) => [streetIndexPage(lang), aboutPage(lang), ...open.map((s) => streetPage(s, lang))])
    for (const p of pages) {
      expect(p.title.length, p.title).toBeLessThanOrEqual(60)
      expect(p.description.length, p.description).toBeGreaterThanOrEqual(50)
      expect(p.description.length, p.description).toBeLessThanOrEqual(160)
    }
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length)
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length)
  })
  it('offers no English version of a page that has none', () => {
    expect(alternate(seo(tokohPage(tokoh.yap)))).toEqual([])
    expect(alternate(seo(streetPage(upcoming, 'en')))).toEqual([])
  })
  it('switches between the two URLs and keeps the query', () => {
    expect(pathIn('en', '/jalan?city=Ipoh')).toBe('/en/jalan?city=Ipoh')
    expect(pathIn('ms', '/en/jalan/jalan-saloma#x')).toBe('/jalan/jalan-saloma#x')
    expect(pathIn('en', '/en/tentang')).toBe('/en/tentang')
    for (const p of ['/', '/kedai', '/tokoh/x', '/jalan/a/b', '/jalanan']) expect(pathIn('en', p)).toBeUndefined()
  })
})

describe('post head', () => {
  it('keeps a fictional post out of the index', () => {
    const head = seo(postPage(postAt(new Date(), [], 'ramlee-jalan')!))
    expect(meta(head, 'robots')).toEqual({ name: 'robots', content: 'noindex' })
    expect(canonical(head)).toBe('https://streetgram.liongkj.com/p/ramlee-jalan')
    expect(meta(head, 'og:type')).toEqual({ property: 'og:type', content: 'article' })
  })
})
