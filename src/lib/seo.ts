import type { JSX } from 'react'
import { data } from '../data/episodes'
import type { postAt } from '../data/feed'
import { coverPhoto, streetBySlug, streetName, streetStories, type Street } from '../data/streets'
import { tokoh, tokohList, type Tokoh } from '../data/tokoh'
import type { Lang } from './i18n'
import { pathIn } from './locale'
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
  /** Defaults to Malay. */
  lang?: Lang
  image?: string
  type?: 'website' | 'article' | 'profile'
  noindex?: boolean
  jsonLd?: JsonLd[]
}

const ogLocale: Record<Lang, string> = { ms: 'ms_MY', en: 'en_GB' }

export const absolute = (path: string) => new URL(path, siteOrigin).href

// react-router types meta entries as <meta> props, but HeadContent renders this one as a JSON-LD script.
function ldJson(j: JsonLd) {
  return { 'script:ld+json': { '@context': 'https://schema.org', ...j } } as Meta
}

/** Both URLs of a page that has an English version, for hreflang. Searchers in any other language get English. */
export function alternates(path: string): Array<{ hreflang: string; href: string }> {
  const ms = pathIn('ms', path)
  const en = pathIn('en', path)
  if (!ms || !en) return []
  return [
    { hreflang: 'ms', href: absolute(ms) },
    { hreflang: 'en', href: absolute(en) },
    { hreflang: 'x-default', href: absolute(en) },
  ]
}

export function seo(p: Page): { meta: Meta[]; links: Link[] } {
  const url = absolute(p.path)
  const lang = p.lang ?? 'ms'
  const others = p.noindex ? [] : alternates(p.path)
  return {
    meta: [
      { title: p.title },
      { name: 'description', content: p.description },
      // Without max-image-preview:large Google may show only a small thumbnail, or leave the page out of Discover.
      { name: 'robots', content: p.noindex ? 'noindex' : 'max-image-preview:large' },
      { property: 'og:title', content: p.title },
      { property: 'og:description', content: p.description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: absolute(p.image ?? DEFAULT_IMAGE) },
      { property: 'og:type', content: p.type ?? 'website' },
      { property: 'og:locale', content: ogLocale[lang] },
      ...(others.length ? [{ property: 'og:locale:alternate', content: ogLocale[lang === 'ms' ? 'en' : 'ms'] }] : []),
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(p.jsonLd ?? []).map(ldJson),
    ],
    links: [{ rel: 'canonical', href: url }, ...others.map(({ hreflang, href }) => ({ rel: 'alternate', hrefLang: hreflang, href }))],
  }
}

export const websiteJsonLd = ldJson({ '@type': 'WebSite', name: SITE_NAME, url: absolute('/'), inLanguage: ['ms', 'en'] })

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
const facts = (t: Tokoh, lang: Lang) => {
  const e = episode(t)
  return [e.contribution.body[lang], ...e.clues.map((c) => c[lang])].flatMap(sentences)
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

const role = (s: Street, lang: Lang) => period(sentences(s.line?.[lang] ?? '')[0])
const trail = (lang: Lang, ...last: [string, string]): JsonLd =>
  breadcrumbs(lang === 'ms' ? [['Utama', '/'], ['Peta Jalan', '/jalan'], last] : [['Home', '/'], ['Street Map', '/en/jalan'], last])

export function streetIndexPage(lang: Lang): Page {
  const names = tokohList.slice(0, 3).map((t) => t.name).join(', ')
  return lang === 'ms'
    ? {
        title: 'Peta Nama Jalan Bersejarah di Malaysia · streetgram',
        description: `Peta jalan yang dinamakan sempena tokoh seperti ${names} dan lain-lain. Ketahui siapa di sebalik setiap nama jalan.`,
        path: '/jalan',
      }
    : {
        title: 'Who Are Malaysia’s Streets Named After? Street Name Map',
        description: `A map of Malaysian streets named after people such as ${names} and others. Find out who is behind each street name.`,
        path: '/en/jalan',
        lang,
      }
}

export function aboutPage(lang: Lang): Page {
  return lang === 'ms'
    ? {
        title: 'Tentang Jalan Malaysia: Sumber, Fiksyen dan AI',
        description: 'Dari mana fakta di laman ini datang, bahagian mana yang rekaan, di mana AI digunakan, dan cara menghantar pembetulan.',
        path: '/tentang',
      }
    : {
        title: 'About Jalan Malaysia: Sources, Fiction and AI',
        description: 'Where the facts on this site come from, which parts are fiction, where AI is used, and how to send a correction.',
        path: '/en/tentang',
        lang,
      }
}

export function streetPage(s: Street, lang: Lang = 'ms'): Page {
  const ms = lang === 'ms'
  const name = streetName(s)
  const path = `${ms ? '' : '/en'}/jalan/${s.slug}` as `/${string}`
  if (s.soon || !s.tokoh)
    return {
      title: ms ? `${name}: Kisah Nama Jalan, Akan Datang` : `${name}: Street Name Story, Coming Soon`,
      description: ms
        ? `${s.oldName ? `${name}, dahulu ${s.oldName}. ` : ''}Episod Jalan Malaysia tentang siapa di sebalik nama ${name} akan menyusul.`
        : `${s.oldName ? `${name}, formerly ${s.oldName}. ` : ''}The Jalan Malaysia episode on who ${name} is named after is coming soon.`,
      path,
      lang,
      noindex: true,
    }
  const t = tokoh[s.tokoh]
  const kind = s.kind ?? 'Jalan'
  const city = s.city ?? 'KL'
  const title = fitTitle(
    ms
      ? [
          `${name}: Siapa ${t.name}? Sejarah Nama ${kind} di ${city}`,
          `${name}: Siapa ${t.name}? Sejarah Nama ${kind}`,
          `Siapa ${t.name}? Sejarah ${name}`,
          `${name}: Siapa ${t.name}?`,
        ]
      : [
          `${name}: Who Was ${t.name}? ${city} Street Name History`,
          `${name}: Who Was ${t.name}? Street Name History`,
          `${name}: Who Was ${t.name}? Name History`,
          `Who Was ${t.name}? ${name} History`,
          `${name}: Who Was ${t.name}?`,
        ],
  )
  const intro = ms ? `${name} dinamakan sempena ${t.name}.` : `${name} is named after ${t.name}.`
  const description = summarise([intro, ...sentences(period(s.line![lang])), ...facts(t, lang)])
  const image = coverPhoto(streetStories[t.id])
  const { published, updated, wikidata, sources } = episode(t)
  return {
    title,
    description,
    path,
    lang,
    image,
    type: 'article',
    jsonLd: [
      {
        '@type': 'Article',
        headline: title,
        description,
        inLanguage: lang,
        image: absolute(image),
        url: absolute(path),
        mainEntityOfPage: absolute(path),
        datePublished: published,
        dateModified: updated ?? published,
        author: org,
        publisher: org,
        citation: sources.map((src) => ({ '@type': 'WebPage', name: src.label[lang], url: src.href })),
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
            description: role(s, lang),
            ...(wikidata && { sameAs: `https://www.wikidata.org/wiki/${wikidata}` }),
          },
        ],
      },
      trail(lang, name, path),
    ],
  }
}

export function tokohPage(t: Tokoh): Page {
  const s = streetBySlug(t.street)!
  const path = `/tokoh/${t.uuid}` as const
  // The street page answers "Siapa X?". This page must not compete with it.
  const title = `Diari Fiksyen ${t.name} (@${t.handle})`
  const description = summarise([`Profil rekaan oleh Jalan Malaysia untuk memperkenalkan kisah ${t.name}.`, role(s, 'ms')], 'Akaun fiksyen, fakta bersumber.')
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
        mainEntity: { '@type': 'Person', name: t.name, description: role(s, 'ms') },
      },
      trail('ms', t.name, path),
    ],
  }
}

/** Posts are fiction, many written by AI. Search should lead to the sourced street pages, so these stay out of the index. */
export function postPage({ kind, post }: NonNullable<ReturnType<typeof postAt>>): Page {
  const t = tokoh[post.tokoh]
  return {
    title: `${t.name} (@${t.handle}): “${post.caption}” · streetgram`,
    description: post.caption,
    path: `/p/${post.id}`,
    image: kind === 'photo' && !post.video ? post.image : t.reel.poster,
    type: 'article',
    noindex: true,
  }
}
