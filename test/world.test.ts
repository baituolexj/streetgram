import { describe, expect, it, vi } from 'vitest'
import { activeTokoh } from '../src/data/personas'
import { feedAt } from '../src/data/feed'
import { tokoh } from '../src/data/tokoh'
import { streetBySlug } from '../src/data/streets'
import { decide, finish } from '../src/lib/npc-life'
import { nowText } from '../src/lib/npc'
import { planWeek, studioScene, weekOf, worldAt } from '../src/lib/world'
import { mergeCatalog, publicCatalog, parseCatalogSupplements, parseResearchCandidates, seedCatalog } from '../src/lib/catalog'
import { makeStudioJob, renderStudioJob, studioCap, studioKey } from '../src/lib/studio'
import { npcMediaType, parseMediaKey } from '../src/lib/npc-media'

const kl = (day: string, hour = '12:00') => new Date(day + 'T' + hour + ':00+08:00')
describe('shared fictional world', () => {
  it('stays deterministic regardless of cast order, until Monday KL', () => {
    const monday = +kl('2026-12-14')
    const late = +kl('2026-12-20', '23:59')
    const next = +kl('2026-12-21', '00:00')
    const plan = planWeek(monday, activeTokoh)!
    expect(planWeek(late, [...activeTokoh].reverse())).toEqual(plan)
    expect(weekOf(late).index).toBe(6)
    expect(worldAt(late, activeTokoh, plan)?.chapter.index).toBe(6)
    expect(worldAt(next, activeTokoh, plan)?.arc.id).not.toBe(plan.id)
    expect(worldAt(monday, [])).toBeNull()
  })
  it('uses only same-city cast and known streets', () => {
    for (let i = 0; i < 20; i++) {
      const w = worldAt(+kl('2026-12-14') + i * 7 * 86400000, activeTokoh)!
      expect(w.simulated).toBe(true)
      for (const id of w.arc.cast) expect(streetBySlug(tokoh[id].street)?.city).toBe(streetBySlug(w.arc.street)?.city)
      for (const place of w.places) expect(streetBySlug(place.street)).toBeDefined()
    }
  })
  it('provides one chapter opportunity per character, consumed on success', () => {
    const now = kl('2026-12-14')
    const world = worldAt(+now, ['yap'])!
    const feed = feedAt(now, [])
    const decision = decide('yap', now, feed, [], undefined, false, [], world)
    expect(decision.worldGoalId).toBe(world.chapter.id)
    expect(decision.goal?.task).toContain('Fictional shared theme')
    const again = decide('yap', now, feed, [], finish(decision, [], false), false, [], world)
    expect(again.worldGoalId).toBeUndefined()
    const asleep = kl('2026-12-14', '03:00')
    expect(decide('yap', asleep, feedAt(asleep, []), [], undefined, false, [], world).mode).toBe('wait')
  })
  it('reduces unrelated feed context without losing the selected target', () => {
    const now = kl('2026-12-14')
    const feed = feedAt(now, [])
    const d = decide('yap', now, feed, [], undefined, false, [], worldAt(+now, ['yap']))
    const old = nowText('yap', feed, now)
    const compact = nowText('yap', feed, now, d)
    expect(compact.length).toBeLessThan(old.length)
    expect(compact.match(/\[post /g)?.length ?? 0).toBeLessThanOrEqual(3)
  })
})
describe('runtime catalog', () => {
  it('publishes only existing attributed claims', () => {
    const catalog = seedCatalog()
    expect(catalog.entries).toHaveLength(activeTokoh.length)
    expect(catalog.entries.every(e => e.facts.length > 0 && e.facts.every(f => f.source.startsWith('http')))).toBe(true)
  })
  it('adds owner-verified supplements to catalog only and rejects unverified claims', () => {
    const fact = { tokoh: 'yap', text: 'Test fixture only', source: 'https://example.org/archive', evidence: 'Test evidence', verified: true }
    const add = parseCatalogSupplements([fact])
    const seed = seedCatalog()
    const merged = mergeCatalog(seed, [], add)
    expect(merged.entries.find(e => e.id === 'yap')?.facts.at(-1)).toEqual({ text: fact.text, source: fact.source, editorial: true })
    expect(seed.entries.find(e => e.id === 'yap')?.facts.some(f => f.text === fact.text)).toBe(false)
    expect(() => parseCatalogSupplements([{ ...fact, verified: false }])).toThrow()
  })
  it('rejects invalid or duplicated source packs and keeps candidates as drafts', () => {
    const candidate = { slug: 'jalan-baru', name: 'Jalan Baru', city: 'Ipoh', sources: ['https://example.org/source'] }
    const catalog = mergeCatalog(seedCatalog(), parseResearchCandidates([candidate]), [])
    expect(publicCatalog(catalog).candidateCount).toBe(catalog.candidates.length)
    expect(JSON.stringify(publicCatalog(catalog))).not.toContain(candidate.sources[0])
    expect(parseResearchCandidates([candidate])[0]?.status).toBe('research-needed')
    expect(() => parseResearchCandidates([candidate, candidate])).toThrow()
    expect(() => parseResearchCandidates([{ ...candidate, sources: ['javascript:alert(1)'] }])).toThrow()
  })
})
describe('autonomous studio', () => {
  const now = +kl('2026-12-14')
  const world = worldAt(now, ['yap'])!
  it('uses curated scenes and keys disjoint from GitHub issue keys', () => {
    const job = makeStudioJob('image', world, now)
    expect(job.prompt).toBe(studioScene(world).prompt)
    expect(job.prompt).toContain('No humans')
    expect(npcMediaType(studioKey('yap', job))).toBe('image/jpeg')
    expect(parseMediaKey(studioKey('yap', job))).toBeNull()
    expect(studioCap('0')).toBe(0)
    expect(studioCap('21')).toBe(0)
  })
  it('generates once and reuses an existing object after restart', async () => {
    const job = makeStudioJob('image', world, now)
    let stored = false
    const head = vi.fn(async () => stored ? {} : null)
    const put = vi.fn(async () => { stored = true })
    const run = vi.fn(async () => ({ image: btoa(String.fromCharCode(255, 216, 255, 217)) }))
    const env = { AI: { run } as unknown as Ai, UPLOADS: { head, put } as unknown as R2Bucket }
    let claims = 0
    const reserve = async () => ++claims === 1
    expect(await renderStudioJob(env, 'yap', job, async () => false)).toBeNull()
    expect(run).not.toHaveBeenCalled()
    const first = await renderStudioJob(env, 'yap', job, reserve)
    expect(first?.file).toBe(studioKey('yap', job))
    expect(await renderStudioJob(env, 'yap', job, reserve)).toEqual(first)
    expect(claims).toBe(1)
    expect(run).toHaveBeenCalledTimes(1)
    expect(put).toHaveBeenCalledTimes(1)
  })
  it('fails closed on an invalid image', async () => {
    const put = vi.fn()
    await expect(renderStudioJob({
      AI: { run: async () => ({ image: btoa('bad') }) } as unknown as Ai,
      UPLOADS: { head: async () => null, put } as unknown as R2Bucket,
    }, 'yap', makeStudioJob('image', world, now), async () => true)).rejects.toThrow('Invalid JPEG')
    expect(put).not.toHaveBeenCalled()
  })
})
