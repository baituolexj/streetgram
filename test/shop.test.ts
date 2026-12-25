import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { checkoutLinks, applyLinks, validGumroad } from '../src/lib/links'
import { products, publishedComic } from '../src/data/products'
import { tokohList } from '../src/data/tokoh'

describe('shop catalogue', () => {
  it('keeps the unpublished card listing preview-only while offering the published comics', () => {
    const l = checkoutLinks({}, { cards: 'https://baituolexj.gumroad.com/l/tkpuoz' })
    expect(l.cards).toBeUndefined()
    expect(l.comic).toBe('https://baituolexj.gumroad.com/l/zgsgqn')
    expect(l['suara-siapa']).toBe('https://baituolexj.gumroad.com/l/hxubkm')
    expect(l['tanah-ni-untuk-siapa']).toBe('https://baituolexj.gumroad.com/l/bbramh')
    expect(l['kita-buat-sendiri']).toBe('https://baituolexj.gumroad.com/l/fqkwfc')
    expect(l['sepuluh-ringgit-sebulan']).toBe('https://baituolexj.gumroad.com/l/ertmal')
    expect(l['pakai-pelitup']).toBe('https://baituolexj.gumroad.com/l/wjlmpc')
    expect(l['siapa-di-bukit-chandu']).toBe('https://baituolexj.gumroad.com/l/kwdlq')
    expect(l['lampu-di-papan']).toBe('https://baituolexj.gumroad.com/l/vzople')
    expect(l['dari-jala-ke-cip']).toBe('https://baituolexj.gumroad.com/l/wcwxyt')
    expect(l['siapa-catat-dentuman-itu']).toBe('https://baituolexj.gumroad.com/l/zxpvda')
    expect(l['siapa-nak-ganti']).toBe('https://baituolexj.gumroad.com/l/eegqfv')
    expect(l['secawan-air-di-wad-tai-wah']).toBe('https://baituolexj.gumroad.com/l/bcjolh')
    expect(l['berapa-harga-tiket']).toBe('https://baituolexj.gumroad.com/l/jhpend')
    expect(l['kasut-siapa-di-tangga']).toBe('https://baituolexj.gumroad.com/l/aqqwvv')
  })

  it('maps only published comics to their own tokoh and keeps all other profiles unlinked', () => {
    const expected: Record<string, string> = {
      yapahloy: 'comic',
      'p.ramlee': 'suara-siapa',
      tunrazak: 'tanah-ni-untuk-siapa',
      chansowlin: 'kita-buat-sendiri',
      tunsambanthan: 'sepuluh-ringgit-sebulan',
      drwulienteh: 'pakai-pelitup',
      leftenanadnan: 'siapa-di-bukit-chandu',
      sybilkathigasu: 'lampu-di-papan',
      drlimchongeu: 'dari-jala-ke-cip',
      munsyiabdullah: 'siapa-catat-dentuman-itu',
      saloma: 'siapa-nak-ganti',
      lokechowkit: 'secawan-air-di-wad-tai-wah',
      sudirman: 'berapa-harga-tiket',
      ajibahabol: 'kasut-siapa-di-tangga',
    }
    for (const { handle } of tokohList) {
      const comic = publishedComic(handle)
      expect(comic?.id, handle).toBe(expected[handle])
      if (comic) expect(comic.price).toBe('RM 7.99')
    }
    expect(publishedComic('')).toBeUndefined()
  })

  it('ships the two public Yap sample pages in both editions', () => {
    for (const lang of ['bm', 'zh']) for (const page of [2, 3])
      expect(existsSync(`public/img/ada-kerja-tak-${lang}-${page}.jpg`)).toBe(true)
  })

  it('lets the publisher activate or override a checkout from Terbit', () => {
    const cards = 'https://baituolexj.gumroad.com/l/tkpuoz'
    expect(checkoutLinks({ cards }, {}).cards).toBe(cards)
    const next = applyLinks({ youtube: {}, shop: {} }, { shop: { 'suara-siapa': 'https://baituolexj.gumroad.com/l/new' } }, [])
    expect(typeof next).toBe('object')
    expect(typeof applyLinks({ youtube: {}, shop: {} }, { shop: { nope: 'https://baituolexj.gumroad.com/l/x' } }, [])).toBe('string')
  })

  it('every product is well formed', () => {
    const handles = tokohList.map((t) => t.handle)
    const ids = new Set<string>()
    for (const p of products) {
      expect(ids.has(p.id)).toBe(false)
      ids.add(p.id)
      expect(existsSync(`public${p.image}`)).toBe(true)
      if (p.url) expect(validGumroad(p.url)).toBe(true)
      if (p.tokoh) expect(handles).toContain(p.tokoh)
    }
    expect(products[0].id).toBe('comic')
  })
})
