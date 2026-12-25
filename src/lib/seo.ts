import type { JSX } from 'react'
import { data } from '../data/episodes'
import { coverPhoto, streetBySlug, streetName, streetStories, type Street } from '../data/streets'
import { tokoh, type Tokoh } from '../data/tokoh'
import { instagramProfile, siteOrigin, youtubeChannel } from './site'

export const SITE_NAME = 'streetgram × Jalan Malaysia'
const DEFAULT_IMAGE = '/img/yap-jalan.jpg'
const TITLE_MAX = 60
const DESCRIPTION_MAX = 160

type JsonLd = Record<string, unknown>
type Meta = JSX.IntrinsicElements['meta']
type Link = JSX.IntrinsicElements['link']

export interface Page {
  title: string
  description: string
  path: `/${string}`
  image?: string
  type?: 'website' | 'article' | 'profile'
  noindex?: boolean
  jsonLd?: JsonLd[]
}

export const absolute = (path: string) => new URL(path, siteOrigin).href

// react-router types meta entries as <meta> props, but HeadContent renders this one as a JSON-LD script.
function ldJson(j: JsonLd) {
  return { 'script:ld+json': { '@context': 'https://schema.org', ...j } } as Meta
}

export function seo(p: Page): { meta: Meta[]; links: Link[] } {
  const url = absolute(p.path)
  return {
    meta: [
      { title: p.title },
      { name: 'description', content: p.description },
      ...(p.noindex ? [{ name: 'robots', content: 'noindex' }] : []),
      { property: 'og:title', content: p.title },
      { property: 'og:description', content: p.description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: absolute(p.image ?? DEFAULT_IMAGE) },
      { property: 'og:type', content: p.type ?? 'website' },
      { property: 'og:locale', content: 'ms_MY' },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(p.jsonLd ?? []).map(ldJson),
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}

export const websiteJsonLd = ldJson({ '@type': 'WebSite', name: SITE_NAME, url: absolute('/'), inLanguage: 'ms' })

const fitTitle = (options: string[]) => options.find((t) => t.length <= TITLE_MAX) ?? options.at(-1)!

// A capital letter before the dot is an initial, as in "P. Ramlee", not a sentence end.
const sentences = (text: string) => text.trim().split(/(?<!\b\p{Lu}\.)(?<=[.!?])\s+/u)
const period = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`)

// Fills up to the length search results show, skipping a sentence that ends like one already used.
function summarise(parts: string[], tail?: string) {
  const budget = DESCRIPTION_MAX - (tail ? tail.length + 1 : 0)
  let out = parts[0]
  for (const s of parts.slice(1)) {
    const repeats = out.includes(s.split(' ').slice(-3).join(' ').slice(0, -1))
    if (!repeats && out.length + 1 + s.length <= budget) out += ` ${s}`
  }
  return tail ? `${out} ${tail}` : out
}

const episode = (t: Tokoh) => data.episodes.find((e) => e.id === t.id)!
const facts = (t: Tokoh) => {
  const e = episode(t)
  return [e.contribution.body.ms, ...e.clues.map((c) => c.ms)].flatMap(sentences)
}
const org = {
  '@type': 'Organization',
  name: 'Jalan Malaysia',
  url: absolute('/'),
  logo: absolute('/img/mark.png'),
  publishingPrinciples: absolute('/tentang'),
  sameAs: [youtubeChannel, instagramProfile],
}

function breadcrumbs(trail: Array<[string, string]>): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(path) })),
  }
}

const role = (s: Street) => period(sentences(s.line ?? '')[0])

export function streetPage(s: Street): Page {
  const name = streetName(s)
  const path = `/jalan/${s.slug}` as const
  if (s.soon || !s.tokoh)
    return {
      title: `${name}: Kisah Nama Jalan, Akan Datang`,
      description: `${s.oldName ? `${name}, dahulu ${s.oldName}. ` : ''}Episod Jalan Malaysia tentang siapa di sebalik nama ${name} akan menyusul.`,
      path,
      noindex: true,
    }
  const t = tokoh[s.tokoh]
  const kind = s.kind ?? 'Jalan'
  const title = fitTitle([
    `${name}: Siapa ${t.name}? Sejarah Nama ${kind} di ${s.city ?? 'KL'}`,
    `${name}: Siapa ${t.name}? Sejarah Nama ${kind}`,
    `Siapa ${t.name}? Sejarah ${name}`,
    `${name}: Siapa ${t.name}?`,
  ])
  const description = summarise([`${name} dinamakan sempena ${t.name}.`, ...sentences(period(s.line!)), ...facts(t)])
  const image = coverPhoto(streetStories[t.id])
  const { published, updated, wikidata, sources } = episode(t)
  return {
    title,
    description,
    path,
    image,
    type: 'article',
    jsonLd: [
      {
        '@type': 'Article',
        headline: title,
        description,
        inLanguage: 'ms',
        image: absolute(image),
        url: absolute(path),
        mainEntityOfPage: absolute(path),
        datePublished: published,
        dateModified: updated ?? published,
        author: org,
        publisher: org,
        citation: sources.map((src) => ({ '@type': 'WebPage', name: src.label.ms, url: src.href })),
        about: [
          {
            '@type': 'Place',
            name,
            geo: { '@type': 'GeoCoordinates', latitude: s.pin.lat, longitude: s.pin.lng },
            containedInPlace: { '@type': 'City', name: s.city ?? 'Kuala Lumpur' },
          },
          {
            '@type': 'Person',
            name: t.name,
            description: role(s),
            ...(wikidata && { sameAs: `https://www.wikidata.org/wiki/${wikidata}` }),
          },
        ],
      },
      breadcrumbs([['Utama', '/'], ['Peta Jalan', '/jalan'], [name, path]]),
    ],
  }
}

export function tokohPage(t: Tokoh): Page {
  const s = streetBySlug(t.street)!
  const path = `/tokoh/${t.uuid}` as const
  // The street page answers "Siapa X?". This page must not compete with it.
  const title = `Diari Fiksyen ${t.name} (@${t.handle})`
  const description = summarise([`Profil rekaan oleh Jalan Malaysia untuk memperkenalkan kisah ${t.name}.`, role(s)], 'Akaun fiksyen, fakta bersumber.')
  return {
    title,
    description,
    path,
    image: t.reel.poster,
    type: 'profile',
    jsonLd: [
      {
        '@type': 'ProfilePage',
        url: absolute(path),
        inLanguage: 'ms',
        mainEntity: { '@type': 'Person', name: t.name, description: role(s) },
      },
      breadcrumbs([['Utama', '/'], ['Peta Jalan', '/jalan'], [t.name, path]]),
    ],
  }
}
