import { describe, expect, it } from 'vitest'
import { data } from '../src/data/episodes'
import { posts, tokoh } from '../src/data/tokoh'
import { streetBySlug, streets } from '../src/data/streets'
import { checkUpload, validKey } from '../src/lib/upload'
import { moodAt } from '../src/lib/time'

const allText = (id: string) => {
  const e = data.episodes.find((x) => x.id === id)!
  return [
    ...e.clues.map((c) => c.ms),
    e.contribution.title.ms,
    e.contribution.body.ms,
    e.contribution.also.ms,
    ...e.timeline.map((t) => t.ms),
  ].join('\n')
}

describe('content', () => {
  it('every Sebenarnya fact is word for word from episodes.ts', () => {
    for (const p of posts) if (p.fact) expect(allText(p.tokoh), p.id).toContain(p.fact.text)
  })
  it('every fact points at a real source', () => {
    for (const p of posts) {
      if (!p.fact) continue
      const e = data.episodes.find((x) => x.id === p.tokoh)!
      expect(e.sources[p.fact.source], p.id).toBeDefined()
    }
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
