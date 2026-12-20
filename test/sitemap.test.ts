import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { postAt } from '../src/data/feed'
import { activeTokoh } from '../src/data/personas'
import { streetBySlug, streets } from '../src/data/streets'
import { byUuid, tokoh } from '../src/data/tokoh'
import { siteOrigin, sitemapPaths, sitemapXml } from '../src/lib/sitemap'

describe('public sitemap', () => {
  it('contains one absolute canonical URL per durable public page', () => {
    const paths = sitemapPaths()
    expect(new Set(paths).size).toBe(paths.length)
    expect(paths).toEqual(expect.arrayContaining(['/', '/jalan', '/reels', '/kedai', '/mamak']))
    expect(paths.filter(p => p.startsWith('/jalan/')).length).toBe(streets.filter(s => s.tokoh && !s.soon).length)
    expect(paths.filter(p => p.startsWith('/tokoh/')).length).toBe(activeTokoh.length)
    for (const path of paths) {
      expect(path).not.toMatch(/[?#]|^\/(admin|api|kopitiam)(\/|$)/)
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
      if (path.startsWith('/p/')) {
        const post = postAt(new Date(), [], decodeURIComponent(path.slice('/p/'.length)))
        expect(post?.kind).toBe('photo')
        expect(tokoh[post!.post.tokoh]).toBeDefined()
      }
    }
    const xml = sitemapXml()
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])).toEqual(paths.map(p => siteOrigin + p))
  })

  it('announces the sitemap without adding or overriding any crawler rules', () => {
    const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8').trim()
    expect(robots).toBe('Sitemap: ' + siteOrigin + '/sitemap.xml')
  })
})
