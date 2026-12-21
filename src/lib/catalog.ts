import { data } from '../data/episodes'
import { activeTokoh } from '../data/personas'
import { streets, streetName } from '../data/streets'
import { posts, tokoh, tokohList, type TokohId } from '../data/tokoh'

export interface CatalogEntry {
  id: TokohId
  name: string
  street: string
  facts: { text: string; source: string; editorial?: boolean }[]
}
export interface Catalog {
  entries: CatalogEntry[]
  candidates: { sources?: string[]; slug: string; name: string; city: string; status: 'research-needed' }[]
}
// Only the count is public. Candidate names, source URLs and briefs stay private.
export function publicCatalog({ entries, candidates }: Catalog) {
  return { entries, candidateCount: candidates.length }
}
export function seedCatalog(): Catalog {
  return {
    // A tokoh without a persona has a street page but takes no part in the NPC world.
    entries: activeTokoh.map(id => tokoh[id]).map(t => {
      const ep = data.episodes.find(e => e.id === t.id)
      return { id: t.id, name: t.name, street: t.street, facts: ep ? [...new Map(posts.filter(p => p.tokoh === t.id && p.fact && ep.sources[p.fact.source]).map(p => {
        const f = p.fact!
        return [f.text, { text: f.text, source: ep.sources[f.source]!.href }] as const
      })).values()] : [] }
    }),
    candidates: streets.filter(s => s.soon).map(s => ({ slug: s.slug, name: streetName(s), city: s.city ?? 'Kuala Lumpur', status: 'research-needed' })),
  }
}

// Owner-ingested dossiers are separate from the trusted facts used by NPC tools.
// No arbitrary R2 content is promoted into a persona or historical fact automatically.
export interface ResearchCandidate {
  slug: string
  name: string
  city: string
  sources: string[]
  status: 'research-needed'
}
export function parseResearchCandidates(value: unknown): ResearchCandidate[] {
  if (!Array.isArray(value) || value.length > 100) throw new Error('Expected at most 100 research candidates')
  const seen = new Set<string>()
  return value.map(raw => {
    if (!raw || typeof raw !== 'object') throw new Error('Invalid candidate')
    const { slug, name, city, sources } = raw as Record<string, unknown>
    if (typeof slug !== 'string' || !/^[a-z0-9-]{1,80}$/.test(slug) || seen.has(slug) ||
        typeof name !== 'string' || !name.trim() || name.length > 100 ||
        typeof city !== 'string' || !city.trim() || city.length > 100 ||
        !Array.isArray(sources) || sources.length > 10 || !sources.every(s => {
          if (typeof s !== 'string' || s.length > 500) return false
          try { const u = new URL(s); return u.protocol === 'https:' && !u.username && !u.password } catch { return false }
        })) throw new Error('Invalid candidate fields')
    seen.add(slug)
    return { slug, name: name.trim(), city: city.trim(), sources: [...new Set(sources as string[])], status: 'research-needed' }
  })
}

// Optional owner-reviewed supplements are public catalog material only.
// The NPC fact tool continues to cite the existing episode corpus.
export interface CatalogSupplement { tokoh: TokohId; text: string; source: string; evidence: string; verified: true }
export function parseCatalogSupplements(value: unknown): CatalogSupplement[] {
  if (!Array.isArray(value) || value.length > 200) throw new Error('Expected at most 200 verified facts')
  const known = new Set(tokohList.map(t => t.id))
  return value.map(raw => {
    if (!raw || typeof raw !== 'object') throw new Error('Invalid catalog fact')
    const { tokoh, text, source, evidence, verified } = raw as Record<string, unknown>
    if (typeof tokoh !== 'string' || !known.has(tokoh as TokohId) || verified !== true ||
        typeof text !== 'string' || !text.trim() || text.length > 500 ||
        typeof evidence !== 'string' || !evidence.trim() || evidence.length > 1000 ||
        typeof source !== 'string' || source.length > 500) throw new Error('Invalid verified fact fields')
    const url = new URL(source)
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid fact source')
    return { tokoh: tokoh as TokohId, text: text.trim(), source, evidence: evidence.trim(), verified: true }
  })
}
export function mergeCatalog(seed: Catalog, candidates: ResearchCandidate[], supplements: CatalogSupplement[]): Catalog {
  const known = new Set(seed.entries.map(e => e.street))
  const drafts = new Map(seed.candidates.map(c => [c.slug, c]))
  for (const candidate of candidates) if (!known.has(candidate.slug)) drafts.set(candidate.slug, candidate)
  return {
    entries: seed.entries.map(entry => {
      const facts = new Map(entry.facts.map(f => [f.text, f]))
      for (const f of supplements) if (f.tokoh === entry.id && !facts.has(f.text))
        facts.set(f.text, { text: f.text, source: f.source, editorial: true })
      return { ...entry, facts: [...facts.values()] }
    }),
    candidates: [...drafts.values()],
  }
}
