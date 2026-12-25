import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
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

  it('keeps Streetgram navigation and a readable alternative to the canvas', () => {
    const html = renderMamakPage()
    expect(html).not.toMatch(/__NAV__|__ICON_|__MAMAK_ROSTER__/)
    expect(html).toContain('href="/mamak" aria-current="page"')
    for (const route of ['/', '/jalan', '/reels', '/kedai']) expect(html).toContain(`href="${route}"`)
    expect(html).toContain('id="roster-open"')
    expect(html).toContain('id="latest"')
    expect(html).toContain('Demo berskrip')
    expect(html.replace(/<link rel="canonical"[^>]*>/, '')).not.toMatch(/(?:src|href)="https?:/)
  })

  it('tells search engines what the page is and where it lives', () => {
    const html = renderMamakPage()
    expect(html).toContain('<title>Mamak Hujan: Lepak Bersama Tokoh Nama Jalan KL</title>')
    expect(html).toContain('<link rel="canonical" href="https://streetgram.liongkj.com/mamak"/>')
    expect(html).toContain('<meta property="og:image" content="https://streetgram.liongkj.com/img/yap-jalan.jpg"/>')
    expect(html).toMatch(/<meta name="description" content="Kedai mamak fiksyen/)
  })

  it('preserves a roster label as data without letting it break out of the script tag', () => {
    const name = '</script><script src="https://example.test/oops"></script>'
    const html = renderMamakPage([{ ...mamakCast[0]!, name }])
    expect(html).not.toContain(name)
    expect(extractRoster(html)[0].name).toBe(name)
  })

  it('lays the scenes out in the order of the model, with a tab, a name and a canvas each', () => {
    const scope = { module: { exports: {} as { Scenes: { id: string }[] } } }
    runInNewContext(readFileSync(new URL('../public/mamak-v1/world.js', import.meta.url), 'utf8'), scope)
    const ids = scope.module.exports.Scenes.map(s => s.id)
    const html = renderMamakPage()
    const all = (pattern: RegExp) => [...html.matchAll(pattern)].map(m => m[1])
    expect(ids.indexOf('mamak')).toBe((ids.length - 1) / 2)
    expect(all(/<button data-scene="(\w+)"/g)).toEqual([...ids])
    expect(all(/<div class="stage" data-scene="(\w+)" role="group" aria-label="[^"]+">\s*<canvas /g)).toEqual([...ids])
    expect(html).toMatch(/<button data-scene="mamak" aria-pressed="true">/)
  })

  it('loads same-origin, versioned files and no inline script or style', () => {
    const html = renderMamakPage()
    expect([...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1])).toEqual([
      '/mamak-v1/world.js?v=3', '/mamak-v1/scenes.js?v=3', '/mamak-v1/app.js?v=3',
    ])
    expect(html).toContain('href="/mamak-v1/app.css?v=3"')
    expect(html).not.toMatch(/<style|\sstyle=|\son\w+=/)
  })
})
