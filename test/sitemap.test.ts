import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { activeTokoh } from '../src/data/personas'
import { streetBySlug, streets } from '../src/data/streets'
import { byUuid } from '../src/data/tokoh'
import { siteOrigin } from '../src/lib/site'
import { sitemapPaths, sitemapXml } from '../src/lib/sitemap'

describe('public sitemap', () => {
  it('contains one absolute canonical URL per durable public page', () => {
    const paths = sitemapPaths()
    expect(new Set(paths).size).toBe(paths.length)
    expect(paths).toEqual(expect.arrayContaining(['/', '/jalan', '/reels', '/kedai', '/mamak', '/tentang', '/dulu-kini']))
    expect(paths.filter(p => p.startsWith('/jalan/')).length).toBe(streets.filter(s => s.tokoh && !s.soon).length)
    expect(paths.filter(p => p.startsWith('/en/'))).toEqual(paths.filter(p => /^\/(jalan|tentang|dulu-kini)/.test(p)).map(p => '/en' + p))
    expect(paths.filter(p => p.startsWith('/tokoh/')).length).toBe(activeTokoh.length)
    for (const path of paths) {
      expect(path).not.toMatch(/[?#]|^\/(admin|api|kopitiam|p)(\/|$)/)
      if (path.startsWith('/jalan/')) {
        const street = streetBySlug(decodeURIComponent(path.slice('/jalan/'.length)))
        expect(street?.tokoh).toBeDefined()
        expect(street?.soon).not.toBe(true)
      }
      if (path.startsWith('/tokoh/')) {
        const id = byUuid(decodeURIComponent(path.slice('/tokoh/'.length)))
        expect(id).toBeDefined()
        expect(activeTokoh).toContain(id)
      }
    }
    const xml = sitemapXml()
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">')
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])).toEqual(paths.map(p => siteOrigin + p))
    expect(xml).toMatch(/jalan-sudirman<\/loc><lastmod>2026-\d\d-\d\d<\/lastmod>/)
    const links = ['ms" href="' + siteOrigin, 'en" href="' + siteOrigin + '/en', 'x-default" href="' + siteOrigin + '/en']
      .map(l => '<xhtml:link rel="alternate" hreflang="' + l + '/jalan/jalan-sudirman"/>').join('')
    expect(xml.split(links).length - 1).toBe(2)
    expect(xml).toContain('<loc>https://streetgram.liongkj.com/mamak</loc></url>')
  })

  it('serves the key IndexNow checks before it trusts our submissions', () => {
    const script = readFileSync(new URL('../.agents/skills/streetgram-daily/scripts/indexnow.mjs', import.meta.url), 'utf8')
    const key = script.match(/const key = '([0-9a-f]{32})'/)![1]
    expect(readFileSync(new URL(`../public/${key}.txt`, import.meta.url), 'utf8')).toBe(key)
  })

  it('announces the sitemap without adding or overriding any crawler rules', () => {
    const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8').trim()
    expect(robots).toBe('Sitemap: ' + siteOrigin + '/sitemap.xml')
  })
})
