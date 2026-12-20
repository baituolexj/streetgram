import { activeTokoh } from '../data/personas'
import { streets } from '../data/streets'
import { photoPosts, tokoh } from '../data/tokoh'

export const siteOrigin = 'https://streetgram.liongkj.com'
const detail = (section: string, slug: string) => '/' + section + '/' + encodeURIComponent(slug)

export function sitemapPaths() {
  // Skip redirects, filtered map URLs, street placeholders, handle aliases,
  // and transient NPC posts. Only durable public pages belong here.
  return [
    '/', '/jalan', '/reels', '/kedai', '/mamak',
    ...streets.filter(s => !s.soon && s.tokoh).map(s => detail('jalan', s.slug)),
    ...activeTokoh.map(id => detail('tokoh', tokoh[id].uuid)),
    ...photoPosts.map(post => detail('p', post.id)),
  ]
}

export function sitemapXml() {
  const locs = sitemapPaths().map(path => '  <url><loc>' + siteOrigin + path + '</loc></url>').join('\n')
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + locs + '\n</urlset>\n'
}
