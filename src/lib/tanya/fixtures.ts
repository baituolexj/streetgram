import type { Provider } from './ask'
import { corpus } from './corpus'
import { examples } from './samples'

// Fixed managed-service contract examples, only for offline preview.
// No ranking or local search. Unscripted input has no fixture.
export const cases = new Map([
  [examples[0], 'ramlee-jalan'],
  ['Jalan P. Ramlee dulu dipanggil apa?', 'ramlee-jalan'],
  [examples[1], 'ramlee-studio'],
  ['Watak apa yang dimainkan oleh P. Ramlee dalam Chinta?', 'ramlee-lepak'],
  [examples[2], 'ramlee-take'],
  ['Siapa hero Penarek Becha?', 'ramlee-beca'],
])

export function chunk(id: string): AiSearchSearchResponse['chunks'][number] {
  const { text, key, metadata } = corpus.find(item => item.metadata.fact_id === id)!
  return { id: 'fixture-' + id, type: 'text', score: 0.9, text, item: { key, metadata } }
}
export const fixture: Provider = {
  async search({ query }) {
    const id = cases.get(query ?? '')
    return { chunks: id ? [chunk(id)] : [] }
  },
  async select(question) { return cases.get(question) ?? 'NONE' },
}
