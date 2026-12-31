import collectionCss from '../collection.css?url'
import leafletCss from 'leaflet/dist/leaflet.css?url'
import petaCss from '../peta.css?url'
import streetCss from '../street.css?url'
import { streetBySlug } from '../data/streets'
import type { Lang } from './i18n'
import { seo, streetIndexPage, streetPage } from './seo'

const css = (...hrefs: string[]) => hrefs.map((href) => ({ rel: 'stylesheet', href }))

export function streetHead(slug: string, lang: Lang) {
  const s = streetBySlug(slug)
  if (!s) return {}
  const { meta, links } = seo(streetPage(s, lang))
  return { meta, links: [...css(streetCss), ...links] }
}

export function streetIndexHead(lang: Lang) {
  const { meta, links } = seo(streetIndexPage(lang))
  return { meta, links: [...css(leafletCss, petaCss), ...links] }
}

export function collectionHead(lang: Lang) {
  const ms = lang === 'ms'
  const { meta, links } = seo({
    title: ms ? 'KL Dulu & Kini · Foto dan Nama Lama Jalan' : 'KL Dulu & Kini · Photographs and Former Street Names',
    description: ms ? 'Cari nama lama jalan Kuala Lumpur, lihat foto bertarikh Jalan Tun Razak dan Jalan P. Ramlee, dan terokai kisah berkaitan dari Ipoh.' : 'Explore Kuala Lumpur’s former road names through dated photographs of Jalan Tun Razak and Jalan P. Ramlee, with a related story from Ipoh.',
    path: ms ? '/dulu-kini' : '/en/dulu-kini',
    lang,
    image: '/img/old-razak-2004.jpg',
  })
  return { meta, links: [...css(collectionCss), ...links] }
}
