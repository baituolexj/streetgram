import { posts } from '../../data/tokoh'
import { data } from '../../data/episodes'
import { seedCatalog } from '../catalog'

// One reviewed public fact per AI Search item. No captions, conversations,
// dynamic catalog additions, research notes or private uploads enter the index.
const approved = ['ramlee-jalan', 'ramlee-take', 'ramlee-studio', 'ramlee-lepak', 'ramlee-beca'] as const
const catalog = seedCatalog().entries.find(e => e.id === 'ramlee')!
const episode = data.episodes.find(e => e.id === 'ramlee')!

export const corpus = approved.map(id => {
  const fact = posts.find(p => p.id === id && p.tokoh === 'ramlee')!.fact!
  const source = episode.sources[fact.source]
  const entry = catalog.facts.find(f => f.text === fact.text && f.source === source.href)
  if (!entry || entry.editorial) throw new Error('Unapproved Tanya item ' + id)
  return {
    key: id + '.txt',
    text: entry.text,
    metadata: { fact_id: id, source_id: source.site, person: 'ramlee' },
    citation: { id, title: source.label.ms, href: entry.source },
  }
})
export type Evidence = typeof corpus[number]
