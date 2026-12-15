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

export interface Street {
  slug: string
  plate: string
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
    plate: 'TUN RAZAK',
    tokoh: 'razak',
    line: 'Perdana Menteri Malaysia kedua, dikenali sebagai Bapa Pembangunan.',
    standIn: '/img/razak-jalan.jpg',
    near: ['jalan-p-ramlee'],
  },
  { slug: 'jalan-tun-h-s-lee', plate: 'TUN H. S. LEE', oldName: 'HIGH STREET', near: ['jalan-yap-ah-loy'], soon: true },
  { slug: 'jalan-tun-tan-cheng-lock', plate: 'TUN TAN CHENG LOCK', oldName: 'FOCH AVENUE', near: ['jalan-yap-ah-loy'], soon: true },
  { slug: 'jalan-raja-chulan', plate: 'RAJA CHULAN', oldName: 'WELD ROAD', renamed: '1982', renamedUnverified: true, near: ['jalan-p-ramlee'], soon: true },
]

export const streetBySlug = (s: string) => streets.find((x) => x.slug === s)

export const titleCase = (plate: string) =>
  'Jalan ' + plate.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase())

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
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(titleCase(s.plate) + ', Kuala Lumpur')}`
}
