import { describe, expect, it } from 'vitest'
import { activeTokoh } from '../src/data/personas'
import { mamakCast, renderMamakPage } from '../src/lib/mamak-page'

function extractRoster(html: string) {
  const payload = html.match(/<script type="application\/json" id="mamak-roster">(.*?)<\/script>/s)?.[1]
  if (!payload) throw new Error('Mamak route is missing its inert roster data')
  return JSON.parse(payload)
}

describe('Mamak public page', () => {
  it('uses all approved tokoh with only public fields and no outside data source', () => {
    const html = renderMamakPage()
    const actors = extractRoster(html)
    expect(actors.map((actor: { id: string }) => actor.id)).toEqual(activeTokoh)
    for (const actor of actors) expect(Object.keys(actor)).toEqual(['id', 'name', 'uuid', 'routine'])
    expect(html).toContain('href="/">Kembali ke Streetgram')
    expect(html).toContain('Buku pertemuan disimpan dalam pelayar sahaja')
  })

  it('preserves a roster label as data without letting it break out of the script tag', () => {
    const name = '</script><script src="https://example.test/oops"></script>'
    const html = renderMamakPage([{ ...mamakCast[0]!, name }])
    expect(html).not.toContain(name)
    expect(extractRoster(html)[0].name).toBe(name)
  })
})
