import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { checkoutLinks, applyLinks, validGumroad } from '../src/lib/links'
import { products } from '../src/data/products'
import { tokohList } from '../src/data/tokoh'

describe('shop catalogue', () => {
  it('keeps the unpublished card listing preview-only while offering the published comics', () => {
    const l = checkoutLinks({}, { cards: 'https://baituolexj.gumroad.com/l/tkpuoz' })
    expect(l.cards).toBeUndefined()
    expect(l.comic).toBe('https://baituolexj.gumroad.com/l/zgsgqn')
    expect(l['suara-siapa']).toBe('https://baituolexj.gumroad.com/l/hxubkm')
    expect(l['tanah-ni-untuk-siapa']).toBe('https://baituolexj.gumroad.com/l/bbramh')
    expect(l['kita-buat-sendiri']).toBe('https://baituolexj.gumroad.com/l/fqkwfc')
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
