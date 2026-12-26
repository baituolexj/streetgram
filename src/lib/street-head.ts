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
