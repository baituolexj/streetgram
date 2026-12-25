import { data } from '../data/episodes'
import { activeTokoh } from '../data/personas'
import { streets } from '../data/streets'
import { tokoh } from '../data/tokoh'
import { siteOrigin } from './site'

interface Entry {
  path: string
  lastmod?: string
}

const detail = (section: string, slug: string) => '/' + section + '/' + encodeURIComponent(slug)

const changed = (id: string) => {
  const { published, updated } = data.episodes.find(e => e.id === id)!
  return updated ?? published
}

export function sitemapEntries(): Entry[] {
  // Skip redirects, filtered map URLs, street placeholders, handle aliases,
  // and every /p/ post: fictional captions are not what searchers look for.
  // Only street pages have a known date. Google ignores lastmod on a site that guesses it.
  return [
    ...['/', '/jalan', '/reels', '/kedai', '/mamak', '/tentang'].map(path => ({ path })),
    ...streets.flatMap(s => (s.soon || !s.tokoh ? [] : [{ path: detail('jalan', s.slug), lastmod: changed(s.tokoh) }])),
    ...activeTokoh.map(id => ({ path: detail('tokoh', tokoh[id].uuid) })),
  ]
}

export const sitemapPaths = () => sitemapEntries().map(e => e.path)

export function sitemapXml() {
  const urls = sitemapEntries().map(({ path, lastmod }) =>
    '  <url><loc>' + siteOrigin + path + '</loc>' + (lastmod ? '<lastmod>' + lastmod + '</lastmod>' : '') + '</url>').join('\n')
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n'
}
