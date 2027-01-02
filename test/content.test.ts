import { describe, expect, it } from 'vitest'
import { data } from '../src/data/episodes'
import { faq } from '../src/data/faq'
import { episodeText, posts, tokoh, upcoming, byHandle } from '../src/data/tokoh'
import { streetBySlug, streetName, streets } from '../src/data/streets'
import { checkUpload, validKey } from '../src/lib/upload'
import { stripImageMetadata } from '../src/lib/exif'
import { moodAt } from '../src/lib/time'

describe('content', () => {
  it('releases Tun Razak on his street and removes him from upcoming suggestions', () => {
    const person = byHandle('tunrazak')
    expect(person?.name).toBe('Tun Razak')
    expect(upcoming).not.toContain('Tun Razak')
    expect(streetBySlug('jalan-tun-razak')).toMatchObject({ tokoh: person!.id, slug: person!.street })
    expect(streetBySlug(person!.street)?.soon).toBeFalsy()
  })
  it('releases Chan Sow Lin on his street, with the reel linking to YouTube until the MP4 is in R2', () => {
    const person = byHandle('chansowlin')
    expect(person?.name).toBe('Chan Sow Lin')
    expect(upcoming).not.toContain('Chan Sow Lin')
    expect(streetBySlug(person!.street)).toMatchObject({ tokoh: person!.id })
    expect(person!.reel.file ?? person!.reel.youtube).toBeTruthy()
  })
  it('releases Tun Sambanthan on his street', () => {
    const person = byHandle('tunsambanthan')
    expect(person?.name).toBe('Tun Sambanthan')
    expect(upcoming).not.toContain('Tun Sambanthan')
    expect(streetBySlug(person!.street)).toMatchObject({ tokoh: person!.id })
  })
  it('releases Wu Lien Teh on his street', () => {
    const person = byHandle('drwulienteh')
    expect(person?.name).toBe('Wu Lien Teh')
    expect(upcoming).not.toContain('Wu Lien Teh')
    expect(streetBySlug(person!.street)).toMatchObject({ tokoh: person!.id })
  })
  it('releases Leftenan Adnan on his street', () => {
    const person = byHandle('leftenanadnan')
    expect(person?.name).toBe('Leftenan Adnan')
    expect(upcoming).not.toContain('Leftenan Adnan')
    expect(streetBySlug(person!.street)).toMatchObject({ tokoh: person!.id })
  })
  it('releases Munsyi Abdullah on his street', () => {
    const person = byHandle('munsyiabdullah')
    expect(person?.name).toBe('Munsyi Abdullah')
    expect(upcoming).not.toContain('Munsyi Abdullah')
    expect(streetBySlug(person!.street)).toMatchObject({ tokoh: person!.id })
  })
  it('releases Lim Chong Eu on his street', () => {
    const person = byHandle('drlimchongeu')
    expect(person?.name).toBe('Lim Chong Eu')
    expect(upcoming).not.toContain('Lim Chong Eu')
    expect(streetBySlug(person!.street)).toMatchObject({ tokoh: person!.id })
  })
  it('releases Sybil Kathigasu on her street', () => {
    const person = byHandle('sybilkathigasu')
    expect(person?.name).toBe('Sybil Kathigasu')
    expect(upcoming).not.toContain('Sybil Kathigasu')
    expect(streetBySlug(person!.street)).toMatchObject({ tokoh: person!.id })
  })
  it('releases Saloma on her street', () => {
    const person = byHandle('saloma')
    expect(person?.name).toBe('Saloma')
    expect(upcoming).not.toContain('Saloma')
    expect(streetBySlug(person!.street)).toMatchObject({ tokoh: person!.id })
  })
  it('releases Loke Chow Kit on his street', () => {
    const person = byHandle('lokechowkit')
    expect(person?.name).toBe('Loke Chow Kit')
    expect(upcoming).not.toContain('Loke Chow Kit')
    expect(streetBySlug(person!.street)).toMatchObject({ slug: 'jalan-chow-kit', tokoh: person!.id })
  })
  it('releases Sudirman Arshad on his street', () => {
    const person = byHandle('sudirman')
    expect(person?.name).toBe('Sudirman Arshad')
    expect(upcoming).not.toContain('Sudirman Arshad')
    expect(streetBySlug(person!.street)).toMatchObject({ slug: 'jalan-sudirman', city: 'Temerloh', tokoh: person!.id })
  })
  it('releases Ajibah Abol on her street', () => {
    const person = byHandle('ajibahabol')
    expect(person?.name).toBe('Ajibah Abol')
    expect(upcoming).not.toContain('Ajibah Abol')
    expect(streetBySlug(person!.street)).toMatchObject({ slug: 'jalan-datuk-ajibah-abol', city: 'Kuching', tokoh: person!.id })
  })
  it('releases Mokhtar Dahari on his road', () => {
    const person = byHandle('mokhtardahari')
    expect(person?.name).toBe('Mokhtar Dahari')
    expect(upcoming).not.toContain('Mokhtar Dahari')
    const road = streetBySlug(person!.street)!
    expect(road).toMatchObject({ slug: 'persiaran-mokhtar-dahari', city: 'Shah Alam', tokoh: person!.id })
    expect(streetName(road)).toBe('Persiaran Mokhtar Dahari')
  })
  it('releases Tun Tan Cheng Lock on his street in Melaka', () => {
    const person = byHandle('tuntanchenglock')
    expect(person?.name).toBe('Tun Tan Cheng Lock')
    expect(upcoming).not.toContain('Tun Tan Cheng Lock')
    const road = streetBySlug(person!.street)!
    expect(road).toMatchObject({ slug: 'jalan-tun-tan-cheng-lock', city: 'Melaka', tokoh: person!.id })
    expect(road.soon).toBeUndefined()
  })
  it('releases Raja Chulan on his street', () => {
    const person = byHandle('rajachulan')
    expect(person?.name).toBe('Raja Chulan')
    expect(upcoming).not.toContain('Raja Chulan')
    const road = streetBySlug(person!.street)!
    expect(road).toMatchObject({ slug: 'jalan-raja-chulan', oldName: 'WELD ROAD', tokoh: person!.id })
    expect(road.soon).toBeUndefined()
  })
  it('releases Karpal Singh on his seafront road', () => {
    const person = byHandle('karpalsingh')
    expect(person?.name).toBe('Karpal Singh')
    const road = streetBySlug(person!.street)!
    expect(road).toMatchObject({ slug: 'persiaran-karpal-singh', city: 'Pulau Pinang', oldName: 'IJM PROMENADE', tokoh: person!.id })
    expect(streetName(road)).toBe('Persiaran Karpal Singh')
    expect(road.soon).toBeUndefined()
  })
  it('releases Tun Fuad Stephens on his road in Kota Kinabalu', () => {
    const person = byHandle('tunfuadstephens')
    expect(person?.name).toBe('Tun Fuad Stephens')
    const road = streetBySlug(person!.street)!
    expect(road).toMatchObject({ slug: 'jalan-tun-fuad-stephens', city: 'Kota Kinabalu', tokoh: person!.id })
    expect(streetName(road)).toBe('Jalan Tun Fuad Stephens')
    expect(road.soon).toBeUndefined()
  })
  it('releases Za’ba on Persiaran Zaaba in Kuala Lumpur', () => {
    const person = byHandle('pendetazaba')
    expect(person?.name).toBe('Za’ba')
    const road = streetBySlug(person!.street)!
    expect(road).toMatchObject({ slug: 'persiaran-zaaba', tokoh: person!.id })
    expect(road.city).toBeUndefined()
    expect(streetName(road)).toBe('Persiaran Zaaba')
    expect(road.soon).toBeUndefined()
  })
  it('releases Tun H.S. Lee on Jalan Tun H. S. Lee in Kuala Lumpur', () => {
    const person = byHandle('tunhslee')
    expect(person?.name).toBe('Tun H.S. Lee')
    const road = streetBySlug(person!.street)!
    expect(road).toMatchObject({ slug: 'jalan-tun-h-s-lee', tokoh: person!.id, oldName: 'HIGH STREET' })
    expect(road.city).toBeUndefined()
    expect(streetName(road)).toBe('Jalan Tun H. S. Lee')
    expect(road.soon).toBeUndefined()
  })
  it('releases Josephine Foss on Jalan Foss in Kuala Lumpur', () => {
    const person = byHandle('josephinefoss')
    expect(person?.name).toBe('Josephine Foss')
    const road = streetBySlug(person!.street)!
    expect(road).toMatchObject({ slug: 'jalan-foss', tokoh: person!.id })
    expect(road.city).toBeUndefined()
    expect(streetName(road)).toBe('Jalan Foss')
    expect(road.soon).toBeUndefined()
  })
  it('every tokoh has questions, answered from their own episode with only the name put back', () => {
    for (const t of Object.values(tokoh)) {
      expect(faq[t.id].length, t.id).toBeGreaterThanOrEqual(3)
      const lines = episodeText(t.id).toLowerCase().split('\n')
      for (const { a } of faq[t.id]) {
        const kept = a.ms.replace('sempena nama ' + t.name, 'nama' + t.name).toLowerCase().split(t.name.toLowerCase()).map((part) => part.trim())
        expect(lines.some((line) => kept.every((part) => line.includes(part))), `${t.id}: ${a.ms}`).toBe(true)
      }
    }
  })
  it('people can ask what a tokoh did and what their road used to be called', () => {
    const answer = (id: keyof typeof faq, q: string) => faq[id].find((x) => x.q.ms === q)?.a.ms
    expect(answer('yap', 'Apa sumbangan Yap Ah Loy kepada Kuala Lumpur?')).toMatch(/^Selepas Perang Saudara Selangor, Yap Ah Loy meminjam wang/)
    expect(answer('wu', 'Apakah nama Cina Wu Lien Teh?')).toContain('Nama Cina Wu Lien Teh ditulis 伍連德.')
    expect(answer('razak', 'Apakah nama lama Jalan Tun Razak?')).toBe('Jalan Pekeliling di Kuala Lumpur dinamakan semula Jalan Tun Razak pada 1983.')
  })
  it('an answer names the person before any pronoun for them', () => {
    const answer = (id: keyof typeof faq, q: string) => faq[id].find((x) => x.q.ms === q)!.a
    expect(answer('loke', 'Jalan Chow Kit dinamakan sempena siapa?')).toMatchObject({
      ms: 'Loke Chow Kit saudagar dari Pulau Pinang, dan Jalan Chow Kit di Kuala Lumpur dinamakan sempena namanya.',
      en: 'Loke Chow Kit was a businessman from Penang, and Jalan Chow Kit in Kuala Lumpur is named after him.',
    })
    expect(answer('yap', 'Bila Yap Ah Loy menjadi Kapitan Cina Kuala Lumpur?').ms).toBe('Pada 1868 Yap Ah Loy menjadi Kapitan Cina ketiga Kuala Lumpur.')
    expect(answer('ramlee', 'Di mana P. Ramlee dilahirkan?').en).toMatch(/^P\. Ramlee was born in Penang in 1929\./)
    expect(answer('ramlee', 'Apakah nama lama Jalan P. Ramlee?')).toEqual({
      ms: 'Jalan P. Ramlee dahulu dikenali sebagai Jalan Parry.',
      en: 'Jalan P. Ramlee used to be Jalan Parry.',
    })
    expect(answer('saloma', 'Siapa nama sebenar Saloma?')).toEqual({
      ms: 'Nama sebenar Saloma ialah Salmah binti Ismail, dan dia lahir di Singapura.',
      en: 'Saloma’s real name was Salmah binti Ismail, and she was born in Singapore.',
    })
    for (const t of Object.values(tokoh)) for (const { a } of faq[t.id]) {
      const pronoun = [a.ms.search(/\b(dia|beliau|namanya|suaranya|jalan ini)\b/i), a.en.search(/\b(he|she|his|her|him|this street)\b/i)]
      const name = [a.ms.indexOf(t.name), a.en.indexOf(t.name)]
      for (const i of [0, 1]) if (pronoun[i] >= 0) expect(name[i] >= 0 && name[i] < pronoun[i], `${t.id}: ${i ? a.en : a.ms}`).toBe(true)
    }
  })
  it('episode dates are real days, and a change never comes before the release', () => {
    for (const { id, published, updated } of data.episodes) {
      for (const d of [published, updated ?? published]) expect(new Date(d).toISOString().slice(0, 10), id).toBe(d)
      expect((updated ?? published) >= published, id).toBe(true)
    }
  })
  it('every source links to a page, not a home page', () => {
    for (const e of data.episodes) for (const s of e.sources) expect(new URL(s.href).pathname, s.href).not.toBe('/')
  })
  it('every Sebenarnya fact is word for word from episodes.ts', () => {
    for (const p of posts) if (p.fact) expect(episodeText(p.tokoh), p.id).toContain(p.fact.text)
  })
  it('every fact points at a real source', () => {
    for (const p of posts) {
      if (!p.fact) continue
      const e = data.episodes.find((x) => x.id === p.tokoh)!
      expect(e.sources[p.fact.source], p.id).toBeDefined()
    }
  })
  it('a new timeline entry or source does not move an older post to another fact', () => {
    const cited = (id: string) => {
      const p = posts.find((x) => x.id === id)!
      return [p.fact!.text, data.episodes.find((e) => e.id === p.tokoh)!.sources[p.fact!.source]!.site]
    }
    expect(cited('yap-jalan')).toEqual(['Selepas kebakaran dan banjir pada 1881, kilang batanya turut membekalkan bahan untuk membina semula pekan.', 'pam.org.my'])
    expect(cited('razak-jalan')[0]).toBe('Menjelang 1990, FELDA telah menempatkan 112,635 peneroka di 317 rancangan di seluruh negara.')
  })
  it('streets referenced by posts and neighbours exist', () => {
    for (const p of posts) if ('street' in p && p.street) expect(streetBySlug(p.street), p.id).toBeDefined()
    for (const s of streets) for (const n of s.near) expect(streetBySlug(n), `${s.slug}→${n}`).toBeDefined()
    for (const t of Object.values(tokoh)) expect(streetBySlug(t.street), t.id).toBeDefined()
  })
  it('post ids are unique', () => {
    expect(new Set(posts.map((p) => p.id)).size).toBe(posts.length)
  })
  it('routine covers every hour', () => {
    for (const t of Object.values(tokoh)) for (let h = 0; h < 24; h++) expect(moodAt(t, h).label).toBeTruthy()
    expect(moodAt(tokoh.yap, 8).label).toContain('lombong')
  })
})

describe('upload checks', () => {
  const form = (o: Record<string, string | File>) => {
    const f = new FormData()
    for (const [k, v] of Object.entries(o)) f.set(k, v)
    return f
  }
  const img = new File([new Uint8Array(10)], 'a.jpg', { type: 'image/jpeg' })
  it('accepts a valid upload', () => {
    expect(checkUpload(form({ file: img, street: 'jalan-yap-ah-loy', consent: 'yes' })).ok).toBe(true)
  })
  it('needs consent, a known street and an image type', () => {
    expect(checkUpload(form({ file: img, street: 'jalan-yap-ah-loy' })).ok).toBe(false)
    expect(checkUpload(form({ file: img, street: 'nope', consent: 'yes' })).ok).toBe(false)
    const txt = new File(['x'], 'a.txt', { type: 'text/plain' })
    expect(checkUpload(form({ file: txt, street: 'jalan-yap-ah-loy', consent: 'yes' })).ok).toBe(false)
  })
})

describe('photo keys', () => {
  const id = '123e4567-e89b-12d3-a456-426614174000'
  it('accepts only keys we create, under the right prefix', () => {
    expect(validKey(`pending/jalan-yap-ah-loy/${id}.jpg`, 'pending/')).toBe(true)
    expect(validKey(`pending/jalan-yap-ah-loy/${id}.jpg`, 'approved/')).toBe(false)
    expect(validKey(`approved/../pending/x/${id}.jpg`, 'approved/')).toBe(false)
    expect(validKey(`approved/jalan-yap-ah-loy/${id}.svg`, 'approved/')).toBe(false)
  })
})

describe('metadata stripping', () => {
  it('strips APP1 (EXIF) and COM from JPEG while keeping APP0 and SOS', () => {
    const app0 = [0xff, 0xe0, 0x00, 0x04, 0x4a, 0x46] // APP0
    const app1 = [0xff, 0xe1, 0x00, 0x06, 0x45, 0x78, 0x69, 0x66] // APP1 Exif
    const com = [0xff, 0xfe, 0x00, 0x04, 0x68, 0x69] // COM
    const sos = [0xff, 0xda, 0x00, 0x03, 0x01, 0x11, 0x22, 0xff, 0xd9] // SOS + EOI
    const input = new Uint8Array([0xff, 0xd8, ...app0, ...app1, ...com, ...sos])
    const out = stripImageMetadata(input, 'image/jpeg')
    expect([...out]).toEqual([0xff, 0xd8, ...app0, ...sos])
  })

  it('strips eXIf and tEXt chunks from PNG while keeping IHDR and IEND', () => {
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
    const chunk = (type: string, data: number[]) => {
      const len = data.length
      return [0, 0, 0, len, ...type.split('').map((c) => c.charCodeAt(0)), ...data, 0, 0, 0, 0]
    }
    const ihdr = chunk('IHDR', [1, 2])
    const exif = chunk('eXIf', [9, 9])
    const text = chunk('tEXt', [8, 8])
    const iend = chunk('IEND', [])
    const input = new Uint8Array([...sig, ...ihdr, ...exif, ...text, ...iend])
    const out = stripImageMetadata(input, 'image/png')
    expect([...out]).toEqual([...sig, ...ihdr, ...iend])
  })

  it('strips EXIF and XMP chunks from WebP and clears VP8X flags', () => {
    const chunk = (fourcc: string, data: number[]) => {
      const pad = data.length & 1 ? [0] : []
      return [...fourcc.split('').map((c) => c.charCodeAt(0)), data.length, 0, 0, 0, ...data, ...pad]
    }
    const vp8x = chunk('VP8X', [0x0c, 0, 0, 0, 0, 0, 0, 0, 0, 0])
    const exif = chunk('EXIF', [1, 2, 3])
    const vp8 = chunk('VP8 ', [4, 5])
    const body = [...vp8x, ...exif, ...vp8]
    const input = new Uint8Array([0x52, 0x49, 0x46, 0x46, 4 + body.length, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, ...body])
    const out = stripImageMetadata(input, 'image/webp')
    // VP8X flags byte (offset 12 + 8 = 20) should have 0x0c cleared
    expect(out[20]).toBe(0x00)
    // EXIF chunk should be gone
    expect(String.fromCharCode(...out)).not.toContain('EXIF')
    expect(String.fromCharCode(...out)).toContain('VP8 ')
  })
})

import { ytId } from '../src/lib/yt'
describe('reel links', () => {
  it('keeps the published films on the right profiles when sync is unavailable', () => {
    expect(tokoh.yap.reel.youtube).toBe('https://www.youtube.com/shorts/SsnvpohAlbI')
    expect(tokoh.ramlee.reel.youtube).toBe('https://www.youtube.com/shorts/nGfuc29DNhs')
    expect(tokoh.adnan.reel.youtube).toBe('https://www.youtube.com/shorts/ecBk6V8FAPc')
    expect(tokoh.lim.reel.youtube).toBe('https://www.youtube.com/shorts/9O795-5uT7s')
    expect(tokoh.munshi.reel.youtube).toBe('https://www.youtube.com/shorts/eTadzBdqiIA')
    expect(tokoh.sybil.reel.youtube).toBe('https://www.youtube.com/shorts/3nnPjrkH7gU')
    expect(tokoh.saloma.reel.youtube).toBe('https://www.youtube.com/shorts/y57uI3piSn8')
    expect(tokoh.loke.reel.youtube).toBe('https://www.youtube.com/shorts/O6Wn2QI3Dv4')
    expect(tokoh.sudirman.reel.youtube).toBe('https://www.youtube.com/shorts/lLfca0jgjjk')
    expect(tokoh.ajibah.reel.youtube).toBe('https://www.youtube.com/shorts/3X8pjp73ALQ')
    expect(tokoh.mokhtar.reel.youtube).toBe('https://www.youtube.com/shorts/fb0fKiyHcpc')
    expect(tokoh.tcl.reel.youtube).toBe('https://www.youtube.com/shorts/CuAmzd5bQPY')
    expect(tokoh.chulan.reel.youtube).toBe('https://www.youtube.com/shorts/zHiiFsQxgzc')
    expect(tokoh.karpal.reel.youtube).toBe('https://www.youtube.com/shorts/FVNBCtHczDU')
    expect(tokoh.fuad.reel.youtube).toBe('https://www.youtube.com/shorts/BsfF19b99_4')
    expect(tokoh.zaba.reel.youtube).toBe('https://www.youtube.com/shorts/HyG2HPQ9LWk')
    expect(tokoh.hslee.reel.youtube).toBe('https://www.youtube.com/shorts/OuJH0Z9PYnI')
    expect(tokoh.foss.reel.youtube).toBe('https://www.youtube.com/shorts/LGL-QLQ4dtc')
  })
  it('reads the video id from Shorts and youtu.be links', () => {
    expect(ytId('https://www.youtube.com/shorts/nGfuc29DNhs')).toBe('nGfuc29DNhs')
    expect(ytId('https://youtu.be/nGfuc29DNhs?si=x')).toBe('nGfuc29DNhs')
    expect(ytId('https://example.com')).toBeNull()
  })
})

import { matchTokoh, parseFeed, reelsFromFeed, validChannelId } from '../src/lib/youtube'
import { tokohList } from '../src/data/tokoh'
const FEED = `<?xml version="1.0"?><feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">
<entry><yt:videoId>SsnvpohAlbI</yt:videoId><title>Jalan Yap Ah Loy | Siapa dia? #JalanMalaysia</title><published>2026-12-13T10:00:00+00:00</published></entry>
<entry><yt:videoId>nGfuc29DNhs</yt:videoId><title>#JalanPRamlee &amp; lagu</title><published>2026-12-14T10:00:00+00:00</published></entry>
<entry><yt:videoId>BBBBBBBBBBB</yt:videoId><title>Behind the scenes</title><published>2026-12-15T10:00:00+00:00</published></entry>
</feed>`
describe('youtube sync', () => {
  it('parses the channel feed', () => {
    const v = parseFeed(FEED)
    expect(v).toHaveLength(3)
    expect(v[1].title).toBe('#JalanPRamlee & lagu')
  })
  it('matches titles and hashtags to tokoh, ignores others', () => {
    expect(matchTokoh('Jalan Yap Ah Loy | Siapa dia?', tokohList)).toBe('yapahloy')
    expect(matchTokoh('#JalanPRamlee', tokohList)).toBe('p.ramlee')
    expect(matchTokoh('Behind the scenes', tokohList)).toBeNull()
    const r = reelsFromFeed(parseFeed(FEED), tokohList)
    expect(Object.keys(r).sort()).toEqual(['p.ramlee', 'yapahloy'])
    expect(r.yapahloy.url).toBe('https://www.youtube.com/shorts/SsnvpohAlbI')
  })
  it('only accepts real channel ids', () => {
    expect(validChannelId('')).toBe(false)
    expect(validChannelId('UC' + 'a'.repeat(22))).toBe(true)
  })
})

import { applyLinks, validGumroad, validYoutube } from '../src/lib/links'
describe('manual publish links', () => {
  const handles = tokohList.map((t) => t.handle)
  it('accepts YouTube and Gumroad links and rejects others', () => {
    expect(validYoutube('https://www.youtube.com/shorts/nGfuc29DNhs')).toBe(true)
    expect(validYoutube('https://evil.example/shorts/nGfuc29DNhs')).toBe(false)
    expect(validGumroad('https://baituolexj.gumroad.com/l/zgsgqn')).toBe(true)
    expect(validGumroad('https://gumroad.com.evil.io/l/x')).toBe(false)
  })
  it('sets, clears and validates', () => {
    const a = applyLinks({ youtube: {}, shop: {} }, { youtube: { yapahloy: 'https://youtu.be/SsnvpohAlbI' }, shop: { comic: 'https://baituolexj.gumroad.com/l/zgsgqn' } }, handles)
    expect(typeof a).toBe('object')
    const b = applyLinks(a as never, { youtube: { yapahloy: null } }, handles)
    expect((b as { youtube: object }).youtube).toEqual({})
    expect(typeof applyLinks(a as never, { youtube: { nobody: 'https://youtu.be/nGfuc29DNhs' } }, handles)).toBe('string')
    expect(typeof applyLinks(a as never, { shop: { comic: 'https://example.com' } }, handles)).toBe('string')
  })
})

describe('Dulu photos', () => {
  it('each old photo exists and is credited in CREDITS.txt', async () => {
    const { existsSync, readFileSync } = await import('node:fs')
    const credits = readFileSync('public/img/CREDITS.txt', 'utf8')
    for (const s of streets.filter((x) => x.old)) {
      const o = s.old!
      expect(existsSync('public' + o.src), o.src).toBe(true)
      expect(credits).toContain(o.src.split('/').pop()!)
      expect(o.licence.length).toBeGreaterThan(0)
      if (o.href) expect(credits).toContain(o.href)
    }
  })
})

describe('Images resizing', () => {
  it('snaps widths and picks a format', async () => {
    const { snapWidth, pickFormat, photoSrcSet } = await import('../src/lib/images')
    expect(snapWidth(null)).toBe(null)
    expect(snapWidth('abc')).toBe(null)
    expect(snapWidth('100')).toBe(320)
    expect(snapWidth('641')).toBe(1280)
    expect(snapWidth('5000')).toBe(1280)
    expect(pickFormat('image/avif,image/webp,*/*')).toBe('image/avif')
    expect(pickFormat('image/webp,*/*')).toBe('image/webp')
    expect(photoSrcSet('approved/a/b.jpg')).toContain('approved%2Fa%2Fb.jpg&w=320 320w')
  })
})
