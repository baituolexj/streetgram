// Street pages. Each released street has a Kini | Dulu cover.
// `view` is the Street View camera for the Kini half. Find it by hand: open the street in Google Maps
// Street View, line it up with the old photo, and copy lat, lng, heading and pitch from the URL
// (…/@LAT,LNG,3a,75y,HEADINGh,PITCHt…). Until it is set, the page shows `standIn` instead.
import type { TokohId } from './tokoh'

export interface StreetView {
  lat: number
  lng: number
  heading: number
  pitch: number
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
  standIn?: string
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
    view: { lat: 3.1469, lng: 101.6978, heading: 35, pitch: 2 },
    standIn: '/img/reel-yap.jpg',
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
    line: 'Seniman Agung. Jalan Parry dinamakan semula pada 1982.',
    oldName: 'JALAN PARRY',
    renamed: '1982',
    view: { lat: 3.155, lng: 101.7086, heading: 20, pitch: 2 },
    standIn: '/img/reel-ramlee.jpg',
    near: ['jalan-raja-chulan', 'jalan-tun-razak'],
  },
  {
    slug: 'jalan-tun-razak',
    pin: { lat: 3.1577, lng: 101.72117 },
    plate: 'TUN RAZAK',
    tokoh: 'razak',
    line: 'Perdana Menteri Malaysia kedua, dikenali sebagai Bapa Pembangunan.',
    standIn: '/img/razak-jalan.jpg',
    near: ['jalan-p-ramlee'],
  },
  {
    slug: 'jalan-chan-sow-lin',
    pin: { lat: 3.1283, lng: 101.7153 },
    plate: 'CHAN SOW LIN',
    tokoh: 'chan',
    line: 'Pembuka kilang besi Chop Mee Lee. Jalan ini kini terkenal dengan bengkel besi.',
    standIn: '/img/reel-chan.jpg',
    near: ['jalan-tun-razak'],
  },
  {
    slug: 'jalan-tun-sambanthan',
    pin: { lat: 3.1305, lng: 101.6862 },
    plate: 'TUN SAMBANTHAN',
    tokoh: 'sambanthan',
    line: 'Pengasas bersama koperasi tanah pekerja ladang. Dahulu Jalan Brickfields.',
    oldName: 'JALAN BRICKFIELDS',
    standIn: '/img/reel-sambanthan.jpg',
    near: [],
  },
  {
    slug: 'jalan-wu-lien-teh',
    city: 'Ipoh',
    pin: { lat: 4.6114, lng: 101.1205 },
    plate: 'WU LIEN TEH',
    tokoh: 'wu',
    line: 'Doktor wabak dari Pulau Pinang, di Ipoh. Papan tandanya pernah dilaporkan dieja Wu Lean Teh.',
    standIn: '/img/reel-wu.jpg',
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
    standIn: '/img/reel-adnan.jpg',
    near: [],
  },
  {
    slug: 'jalan-munshi-abdullah',
    city: 'Melaka',
    pin: { lat: 2.1990, lng: 102.2480 },
    plate: 'MUNSHI ABDULLAH',
    tokoh: 'munshi',
    line: 'Guru bahasa dan penulis Hikayat Abdullah, dari Melaka.',
    standIn: '/img/reel-munshi.jpg',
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
    standIn: '/img/reel-lim.jpg',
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

export function streetViewEmbed(v: StreetView, key: string): string {
  const q = new URLSearchParams({
    key,
    location: `${v.lat},${v.lng}`,
    heading: String(v.heading),
    pitch: String(v.pitch),
    fov: String(v.fov ?? 80),
  })
  return `https://www.google.com/maps/embed/v1/streetview?${q}`
}

export function mapsLink(s: Street): string {
  if (s.view)
    return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${s.view.lat},${s.view.lng}&heading=${s.view.heading}&pitch=${s.view.pitch}`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${streetName(s)}, ${s.city ?? 'Kuala Lumpur'}`)}`
}
