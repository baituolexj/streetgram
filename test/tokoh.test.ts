import { describe, expect, it } from 'vitest'
import { byUuid, tokohByUuidOrSlug, tokohList } from '../src/data/tokoh'

describe('tokoh UUIDs', () => {
  it('gives each tokoh a distinct v4 UUID', () => {
    const uuids = tokohList.map((t) => t.uuid)
    expect(new Set(uuids).size).toBe(tokohList.length)
    for (const u of uuids) expect(u).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })
  it('finds a tokoh by UUID only', () => {
    expect(byUuid('3a545d2e-f3e6-4e6e-89cb-0cfe03ad7081')).toBe('ramlee')
    expect(byUuid('ramlee')).toBeUndefined()
  })
  it('parses a UUID or a slug from outside input', () => {
    expect(tokohByUuidOrSlug('b9120274-a3c9-4210-8781-989fc7761407')).toBe('yap')
    expect(tokohByUuidOrSlug('razak')).toBe('razak')
    expect(tokohByUuidOrSlug('tunrazak')).toBeUndefined()
    expect(tokohByUuidOrSlug('toString')).toBeUndefined()
    expect(tokohByUuidOrSlug('B9120274-A3C9-4210-8781-989FC7761407')).toBeUndefined()
  })
})
