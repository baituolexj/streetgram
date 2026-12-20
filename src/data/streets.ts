// Peta markers and Street View cameras are independent. Verify outdoor coverage on the named road.
import { data, type Text } from './episodes'
import type { TokohId } from './tokoh'

export interface StreetView {
  lat: number
  lng: number
  heading?: number
  pitch?: number
  fov?: number
}

export interface OldPhoto {
  src: string
  credit: string
  licence: string
  year?: string
  href?: string
}

export interface LatLng {
  lat: number
  lng: number
}

export interface Street {
  slug: string
  plate: string
  /** Road type on the sign when it is not "Jalan", e.g. "Lebuhraya". */
  kind?: string
  /** Town for map searches. Defaults to Kuala Lumpur. */
  city?: string
  /** Map marker on /jalan, a point on the street from OpenStreetMap. */
  pin: LatLng
  tokoh?: TokohId
  line?: string
  oldName?: string
  renamed?: string
  // Marked when the rename year still needs checking.
  renamedUnverified?: boolean
  view?: StreetView
  old?: OldPhoto
  near: string[]
  soon?: boolean
}

export const streets: Street[] = [
  {
    slug: 'jalan-yap-ah-loy',
    pin: { lat: 3.14689, lng: 101.6969 },
    plate: 'YAP AH LOY',
    tokoh: 'yap',
    line: 'Kapitan Cina ketiga Kuala Lumpur, 1868',
    view: { lat: 3.14689, lng: 101.6969 },
    old: {
      src: '/img/old-yap-1884.jpg',
      credit: 'Kuala Lumpur, G.R. Lambert & Co.',
      licence: 'Domain awam',
      year: 'c. 1884',
      href: 'https://commons.wikimedia.org/wiki/File:Panorama_of_Kuala_Lumpur_ca._1884.jpg',
    },
    near: ['jalan-tun-h-s-lee', 'jalan-tun-tan-cheng-lock'],
  },
  {
    slug: 'jalan-p-ramlee',
    pin: { lat: 3.1525, lng: 101.7069 },
    plate: 'P. RAMLEE',
    tokoh: 'ramlee',
    line: 'Seniman Agung. Dahulu jalan ini dikenali sebagai Jalan Parry.',
    oldName: 'JALAN PARRY',
    view: { lat: 3.15528, lng: 101.70882 },
    near: ['jalan-raja-chulan', 'jalan-tun-razak'],
  },
  {
    slug: 'jalan-tun-razak',
    pin: { lat: 3.1577, lng: 101.72117 },
    plate: 'TUN RAZAK',
    tokoh: 'razak',
    line: 'Perdana Menteri Malaysia kedua, dikenali sebagai Bapa Pembangunan.',
    view: { lat: 3.16376, lng: 101.71628 },
    near: ['jalan-p-ramlee'],
  },
  {
    slug: 'jalan-chan-sow-lin',
    pin: { lat: 3.1283, lng: 101.7153 },
    plate: 'CHAN SOW LIN',
    tokoh: 'chan',
    line: 'Pembuka kilang besi Chop Mee Lee. Jalan ini kini terkenal dengan bengkel besi.',
    view: { lat: 3.12351, lng: 101.71320 },
    near: ['jalan-tun-razak'],
  },
  {
    slug: 'jalan-tun-sambanthan',
    pin: { lat: 3.1305, lng: 101.6862 },
    plate: 'TUN SAMBANTHAN',
    tokoh: 'sambanthan',
    line: 'Pengasas bersama koperasi tanah pekerja ladang. Dahulu Jalan Brickfields.',
    oldName: 'JALAN BRICKFIELDS',
    view: { lat: 3.13397, lng: 101.68881 },
    near: [],
  },
  {
    slug: 'jalan-wu-lien-teh',
    city: 'Ipoh',
    pin: { lat: 4.6114, lng: 101.1205 },
    plate: 'WU LIEN TEH',
    tokoh: 'wu',
    line: 'Doktor wabak dari Pulau Pinang, di Ipoh. Papan tandanya pernah dilaporkan dieja Wu Lean Teh.',
    view: { lat: 4.61118, lng: 101.11996 },
    near: [],
  },
  {
    slug: 'jalan-leftenan-adnan',
    city: 'Seremban',
    pin: { lat: 2.7245, lng: 101.9405 },
    plate: 'LEFTENAN ADNAN',
    tokoh: 'adnan',
    line: 'Pegawai Rejimen Melayu dari Kajang. Dahulu Locke Road, Seremban.',
    oldName: 'LOCKE ROAD',
    view: { lat: 2.72979, lng: 101.94186 },
    near: [],
  },
  {
    slug: 'jalan-munshi-abdullah',
    city: 'Melaka',
    pin: { lat: 2.1990, lng: 102.2480 },
    plate: 'MUNSHI ABDULLAH',
    tokoh: 'munshi',
    line: 'Guru bahasa dan penulis Hikayat Abdullah, dari Melaka.',
    view: { lat: 2.20021, lng: 102.25143 },
    near: [],
  },
  {
    slug: 'lebuhraya-tun-dr-lim-chong-eu',
    city: 'Pulau Pinang',
    pin: { lat: 5.3820, lng: 100.3270 },
    plate: 'TUN DR LIM CHONG EU',
    kind: 'Lebuhraya',
    tokoh: 'lim',
    line: 'Ketua Menteri Pulau Pinang. Lebuh raya ini melalui zon perindustrian Bayan Lepas.',
    view: { lat: 5.34803, lng: 100.30957 },
    near: [],
  },
  { slug: 'jalan-tun-h-s-lee', pin: { lat: 3.14475, lng: 101.69665 }, plate: 'TUN H. S. LEE', oldName: 'HIGH STREET', near: ['jalan-yap-ah-loy'], soon: true },
  { slug: 'jalan-tun-tan-cheng-lock', pin: { lat: 3.14554, lng: 101.69925 }, plate: 'TUN TAN CHENG LOCK', oldName: 'FOCH AVENUE', near: ['jalan-yap-ah-loy'], soon: true },
  { slug: 'jalan-raja-chulan', pin: { lat: 3.1499, lng: 101.71355 }, plate: 'RAJA CHULAN', oldName: 'WELD ROAD', renamed: '1982', renamedUnverified: true, near: ['jalan-p-ramlee'], soon: true },
]

export const streetBySlug = (s: string) => streets.find((x) => x.slug === s)

export const titleCase = (plate: string, kind = 'Jalan') =>
  kind + ' ' + plate.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase())

/** Full road name, e.g. "Jalan Yap Ah Loy" or "Lebuhraya Tun Dr Lim Chong Eu". */
export const streetName = (s: Pick<Street, 'plate' | 'kind'>) => titleCase(s.plate, s.kind)

function camera(v: StreetView) {
  return {
    ...(v.heading != null && { heading: String(v.heading) }),
    ...(v.pitch != null && { pitch: String(v.pitch) }),
    ...(v.fov != null && { fov: String(v.fov) }),
  }
}

export function streetViewEmbed(v: StreetView, key: string): string {
  const q = new URLSearchParams({ key, location: `${v.lat},${v.lng}`, source: 'outdoor', ...camera(v) })
  return `https://www.google.com/maps/embed/v1/streetview?${q}`
}

// The separate map action must stay usable even when Google has no imagery.
export function locationLink(s: Street): string {
  const v = s.view ?? s.pin
  const q = new URLSearchParams({ api: '1', query: `${v.lat},${v.lng}` })
  return `https://www.google.com/maps/search/?${q}`
}

export function mapsLink(s: Street): string {
  const v = s.view ?? s.pin
  const q = new URLSearchParams({ api: '1', map_action: 'pano', viewpoint: `${v.lat},${v.lng}`, ...camera(v) })
  return `https://www.google.com/maps/@?${q}`
}

interface StreetStory {
  photo: `/img/street-${string}.jpg` | '/img/ramlee-sign.jpg' | '/img/ipoh.jpg'
  caption: Text
  title: string
  note: Text
  source: { site: string; href: string }
}

export function coverPhoto(story: StreetStory) {
  return story.photo.replace('/img/street-', '/img/wide/street-')
}

function episodeNote(id: TokohId, clue: 0 | 1 | 2, site: string) {
  const episode = data.episodes.find(e => e.id === id)!
  return { note: episode.clues[clue], source: episode.sources.find(s => s.site === site)! }
}

// Only documented photographs belong here. Context photos are labelled separately from road views.
export const streetStories: Record<TokohId, StreetStory> = {
  yap: {
    photo: '/img/street-yap.jpg',
    caption: { ms: 'Simpang Jalan Yap Ah Loy · 2007', en: 'Jalan Yap Ah Loy junction · 2007' },
    title: 'Kuala Lumpur · c. 1884',
    ...episodeNote('yap', 0, 'pam.org.my'),
  },
  ramlee: {
    photo: '/img/ramlee-sign.jpg',
    caption: { ms: 'Papan tanda · 2008', en: 'Street sign · 2008' },
    title: 'Jalan Parry',
    ...episodeNote('ramlee', 1, 'biblioasia.nlb.gov.sg'),
  },
  razak: {
    photo: '/img/street-razak.jpg',
    caption: { ms: 'Jalan Tun Razak · 2014', en: 'Jalan Tun Razak · 2014' },
    title: 'Penyata Razak',
    ...episodeNote('razak', 2, 'pustakailmu.arkib.gov.my'),
  },
  chan: {
    photo: '/img/street-chan.jpg',
    caption: { ms: 'Jalan Chan Sow Lin · 2024', en: 'Jalan Chan Sow Lin · 2024' },
    title: 'Chop Mee Lee',
    ...episodeNote('chan', 0, 'thestar.com.my'),
  },
  sambanthan: {
    photo: '/img/street-sambanthan.jpg',
    caption: { ms: 'Brickfields · 2024', en: 'Brickfields · 2024' },
    title: 'Jalan Brickfields',
    note: {
      ms: 'Jalan ini pernah merentasi sebuah ladang kelapa. Selepas kebakaran dan banjir di Kuala Lumpur pada 1881, kawasan ini menjadi pusat pembuatan batu bata untuk membina semula bandar.',
      en: 'The road once ran through a coconut plantation. After fire and flooding struck Kuala Lumpur in 1881, the area supplied bricks to rebuild the town.',
    },
    source: { site: 'The Edge Malaysia', href: 'https://theedgemalaysia.com/article/streetscapes-fields-bricks-urbanisation' },
  },
  wu: {
    photo: '/img/ipoh.jpg',
    caption: { ms: 'Foto bandar · Dewan Bandaraya Ipoh', en: 'City photo · Ipoh City Hall' },
    title: 'Wu Lien-teh · 2015',
    ...episodeNote('wu', 2, 'thestar.com.my'),
  },
  adnan: {
    photo: '/img/street-adnan.jpg',
    caption: { ms: 'Bangunan Persatuan Fui Chiu · 2025', en: 'Fui Chiu Association building · 2025' },
    title: 'Locke Road',
    ...episodeNote('adnan', 2, 'penang-traveltips.com'),
  },
  munshi: {
    photo: '/img/street-munshi.jpg',
    caption: { ms: 'Jalan Munshi Abdullah · 2021', en: 'Jalan Munshi Abdullah · 2021' },
    title: 'Hikayat Abdullah',
    ...episodeNote('munshi', 0, 'eresources.nlb.gov.sg'),
  },
  lim: {
    photo: '/img/street-lim.jpg',
    caption: { ms: 'Bayan Lepas · 2023', en: 'Bayan Lepas · 2023' },
    title: 'Bayan Lepas',
    ...episodeNote('lim', 0, 'mida.gov.my'),
  },
}
