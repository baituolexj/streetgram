// The tokoh (people behind the street names) and their fictional "Kalau hari ini" content.
// Any "Sebenarnya" fact must come word for word from episodes.ts. Tests check this.
import { data, type Episode } from './episodes'

export type TokohId = 'yap' | 'ramlee' | 'razak' | 'chan' | 'sambanthan' | 'wu' | 'adnan' | 'munshi' | 'lim' | 'sybil' | 'saloma' | 'loke' | 'sudirman' | 'ajibah' | 'mokhtar' | 'tcl' | 'chulan' | 'karpal' | 'fuad' | 'zaba' | 'hslee' | 'foss'

declare const uuidBrand: unique symbol
export type TokohUuid = string & { readonly [uuidBrand]: true }

export interface Tokoh {
  id: TokohId
  uuid: TokohUuid
  handle: string
  name: string
  avatar: string
  avatarCredit: string
  bio: string
  street: string
  // `file` is the MP4 in R2 under reels/. Without it the poster links to `youtube`.
  reel: { poster: string; file?: string; youtube?: string }
  // Fixed daily routine on KL time. [startHour, label, active]
  routine: Array<[number, string, boolean]>
}

export const tokoh: Record<TokohId, Tokoh> = {
  yap: {
    id: 'yap',
    uuid: 'b9120274-a3c9-4210-8781-989fc7761407' as TokohUuid,
    handle: 'yapahloy',
    name: 'Yap Ah Loy',
    avatar: '/img/av-yap.jpg',
    avatarCredit: 'Pelukis tidak diketahui · Wikimedia Commons',
    bio: 'Masih sibuk di pekan',
    street: 'jalan-yap-ah-loy',
    reel: { poster: '/img/reel-yap.jpg', file: 'yap-59efc649.mp4', youtube: 'https://www.youtube.com/shorts/SsnvpohAlbI' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🔨 Di lombong', true],
      [12, '☕ Kopitiam', true],
      [14, '🧱 Tapak binaan', true],
      [19, '🏮 Di kongsi', true],
      [23, '😴 Tidur', false],
    ],
  },
  ramlee: {
    id: 'ramlee',
    uuid: '3a545d2e-f3e6-4e6e-89cb-0cfe03ad7081' as TokohUuid,
    handle: 'p.ramlee',
    name: 'P. Ramlee',
    avatar: '/img/av-ramlee.jpg',
    avatarCredit: 'Dunia Film, 15 Mei 1954, hlm. 20 · Wikimedia Commons',
    bio: 'Masih di set penggambaran',
    street: 'jalan-p-ramlee',
    reel: { poster: '/img/reel-ramlee.jpg', file: 'ramlee-fa274e26.mp4', youtube: 'https://www.youtube.com/shorts/nGfuc29DNhs' },
    routine: [
      [0, '😴 Tidur', false],
      [9, '🎬 Di set', true],
      [13, '☕ Lepak', true],
      [15, '🎵 Studio rakaman', true],
      [20, '🎤 Persembahan', true],
    ],
  },
  razak: {
    id: 'razak',
    uuid: 'c3fc62f9-3649-4d7f-a657-c0c1a42b5f45' as TokohUuid,
    handle: 'tunrazak',
    name: 'Tun Razak',
    avatar: '/img/av-razak.jpg',
    avatarCredit: 'Kerajaan Malaysia · Wikimedia Commons',
    bio: 'Hari ini turun padang',
    street: 'jalan-tun-razak',
    reel: { poster: '/img/reel-razak.jpg', file: 'razak-58703a7a.mp4', youtube: 'https://www.youtube.com/shorts/SHkTQbyaKZE' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🌱 Di kebun', true],
      [10, '🗺️ Turun padang', true],
      [13, '☕ Rehat', true],
      [14, '📝 Mesyuarat', true],
      [20, '📚 Membaca', true],
      [23, '😴 Tidur', false],
    ],
  },
  chan: {
    id: 'chan',
    uuid: 'd70f10af-bcbb-471c-88d6-4f01116ab155' as TokohUuid,
    handle: 'chansowlin',
    name: 'Chan Sow Lin',
    avatar: '/img/av-chan.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Di bengkel sejak subuh',
    street: 'jalan-chan-sow-lin',
    reel: { poster: '/img/reel-chan.jpg', youtube: 'https://www.youtube.com/shorts/54LQjg3tyCc' },
    routine: [
      [0, '😴 Tidur', false],
      [6, '🔥 Di bengkel', true],
      [12, '☕ Kopitiam', true],
      [13, '🔧 Ajar perantis', true],
      [18, '⛏️ Lawat lombong', true],
      [21, '😴 Tidur', false],
    ],
  },
  sambanthan: {
    id: 'sambanthan',
    uuid: '53d08189-fe0c-488f-835c-833d38ac9600' as TokohUuid,
    handle: 'tunsambanthan',
    name: 'Tun Sambanthan',
    avatar: '/img/av-sambanthan.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Pagi-pagi di ladang',
    street: 'jalan-tun-sambanthan',
    reel: { poster: '/img/reel-sambanthan.jpg', youtube: 'https://www.youtube.com/shorts/Jjqw2Hjhoeg' },
    routine: [
      [0, '😴 Tidur', false],
      [6, '🌳 Di ladang', true],
      [10, '🤝 Mesyuarat koperasi', true],
      [13, '☕ Rehat', true],
      [14, '📒 Semak buku akaun', true],
      [18, '🏠 Ziarah rumah pekerja', true],
      [22, '😴 Tidur', false],
    ],
  },
  wu: {
    id: 'wu',
    uuid: '4c5ebdbb-b5c3-43c1-b764-c868d674dc41' as TokohUuid,
    handle: 'drwulienteh',
    name: 'Wu Lien Teh',
    avatar: '/img/av-wu.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Klinik buka pukul tujuh',
    street: 'jalan-wu-lien-teh',
    reel: { poster: '/img/reel-wu.jpg', youtube: 'https://www.youtube.com/shorts/RlfXN6VWNes' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🩺 Di klinik', true],
      [12, '☕ Kopitiam', true],
      [14, '🔬 Makmal', true],
      [17, '📚 Perpustakaan', true],
      [21, '😴 Tidur', false],
    ],
  },
  adnan: {
    id: 'adnan',
    uuid: '78448657-2e02-4b31-90ae-ff1500bb38ea' as TokohUuid,
    handle: 'leftenanadnan',
    name: 'Leftenan Adnan',
    avatar: '/img/av-adnan.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Bangun sebelum subuh',
    street: 'jalan-leftenan-adnan',
    reel: { poster: '/img/reel-adnan.jpg', youtube: 'https://www.youtube.com/shorts/ecBk6V8FAPc' },
    routine: [
      [0, '😴 Tidur', false],
      [6, '🏃 Latihan pagi', true],
      [8, '📋 Di kem', true],
      [12, '☕ Rehat', true],
      [14, '🎓 Latih rekrut', true],
      [18, '⚽ Sukan petang', true],
      [20, '📖 Membaca', true],
      [22, '😴 Tidur', false],
    ],
  },
  munshi: {
    id: 'munshi',
    uuid: 'b862a629-6d70-4829-bc03-70233d6f2483' as TokohUuid,
    handle: 'munsyiabdullah',
    name: 'Munsyi Abdullah',
    avatar: '/img/av-munshi.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Buku nota sentiasa di poket',
    street: 'jalan-munshi-abdullah',
    reel: { poster: '/img/reel-munshi.jpg', youtube: 'https://www.youtube.com/shorts/eTadzBdqiIA' },
    routine: [
      [0, '😴 Tidur', false],
      [6, '✍️ Menulis', true],
      [9, '🏫 Mengajar bahasa', true],
      [13, '☕ Rehat', true],
      [14, '📚 Di perpustakaan', true],
      [17, '🚶 Jalan-jalan di bandar', true],
      [21, '😴 Tidur', false],
    ],
  },
  lim: {
    id: 'lim',
    uuid: 'cbd6f252-c48b-4591-83c1-1a26224374c9' as TokohUuid,
    handle: 'drlimchongeu',
    name: 'Lim Chong Eu',
    avatar: '/img/av-lim.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Pulau Pinang, pagi-pagi lagi',
    street: 'lebuhraya-tun-dr-lim-chong-eu',
    reel: { poster: '/img/reel-lim.jpg', youtube: 'https://www.youtube.com/shorts/9O795-5uT7s' },
    routine: [
      [0, '😴 Tidur', false],
      [6, '🚶 Jalan pagi', true],
      [8, '🏭 Lawat kilang', true],
      [12, '☕ Rehat', true],
      [14, '📐 Mesyuarat perancangan', true],
      [19, '📚 Membaca', true],
      [22, '😴 Tidur', false],
    ],
  },
  sybil: {
    id: 'sybil',
    uuid: '5ac71bb3-7053-4fff-83aa-0161e275d3b6' as TokohUuid,
    handle: 'sybilkathigasu',
    name: 'Sybil Kathigasu',
    avatar: '/img/av-sybil.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Jururawat dan bidan di Papan',
    street: 'jalan-sybil-kathigasu',
    reel: { poster: '/img/reel-sybil.jpg', youtube: 'https://www.youtube.com/shorts/3nnPjrkH7gU' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🩺 Di klinik', true],
      [12, '☕ Rehat', true],
      [14, '🏠 Ziarah rumah', true],
      [18, '📖 Membaca', true],
      [21, '😴 Tidur', false],
    ],
  },
  saloma: {
    id: 'saloma',
    uuid: '7a0bc53e-3d84-44f8-89bb-03de4ff02bdc' as TokohUuid,
    handle: 'saloma',
    name: 'Saloma',
    avatar: '/img/av-saloma.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Penyanyi yang menjahit bajunya sendiri',
    street: 'jalan-saloma',
    reel: { poster: '/img/reel-saloma.jpg', youtube: 'https://www.youtube.com/shorts/y57uI3piSn8' },
    routine: [
      [0, '😴 Tidur', false],
      [8, '🧵 Menjahit', true],
      [12, '☕ Rehat', true],
      [14, '🎼 Latihan', true],
      [20, '🎤 Persembahan', false],
      [23, '😴 Tidur', false],
    ],
  },
  loke: {
    id: 'loke',
    uuid: '36b3e9bc-d2ee-48d6-90e1-d2698d07e191' as TokohUuid,
    handle: 'lokechowkit',
    name: 'Loke Chow Kit',
    avatar: '/img/av-loke.jpg',
    avatarCredit: 'Twentieth Century Impressions of British Malaya, 1908 · Wikimedia Commons',
    bio: 'Tauke kedai yang rajin mesyuarat',
    street: 'jalan-chow-kit',
    reel: { poster: '/img/reel-loke.jpg', youtube: 'https://www.youtube.com/shorts/O6Wn2QI3Dv4' },
    routine: [
      [0, '😴 Tidur', false],
      [8, '🛍️ Di kedai', true],
      [12, '☕ Rehat', true],
      [14, '📋 Mesyuarat wad', true],
      [17, '📦 Kira stok', true],
      [21, '😴 Tidur', false],
    ],
  },
  sudirman: {
    id: 'sudirman',
    uuid: 'c8581817-3767-4d57-bc57-2c0a2b061bb8' as TokohUuid,
    handle: 'sudirman',
    name: 'Sudirman Arshad',
    avatar: '/img/av-sudirman.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Peguam yang memilih pentas',
    street: 'jalan-sudirman',
    reel: { poster: '/img/reel-sudirman.jpg', youtube: 'https://www.youtube.com/shorts/lLfca0jgjjk' },
    routine: [
      [0, '😴 Tidur', false],
      [9, '✍️ Menulis', true],
      [12, '☕ Rehat', true],
      [14, '🎼 Latihan', true],
      [20, '🎤 Persembahan', false],
      [23, '😴 Tidur', false],
    ],
  },
  ajibah: {
    id: 'ajibah',
    uuid: '2b265ac2-6955-4569-935e-22c5a4f1ba1d' as TokohUuid,
    handle: 'ajibahabol',
    name: 'Ajibah Abol',
    avatar: '/img/av-ajibah.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Cikgu tadika di bawah rumah',
    street: 'jalan-datuk-ajibah-abol',
    reel: { poster: '/img/reel-ajibah.jpg', youtube: 'https://www.youtube.com/shorts/3X8pjp73ALQ' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🧸 Di tadika', true],
      [12, '☕ Rehat', true],
      [14, '✏️ Kelas petang', true],
      [17, '🚶 Jalan-jalan di bandar', true],
      [21, '😴 Tidur', false],
    ],
  },
  mokhtar: {
    id: 'mokhtar',
    uuid: 'abbfd7f8-21dc-4cb2-ae30-62c3bd2d536e' as TokohUuid,
    handle: 'mokhtardahari',
    name: 'Mokhtar Dahari',
    avatar: '/img/av-mokhtar.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Habis kerja, terus ke padang',
    street: 'persiaran-mokhtar-dahari',
    reel: { poster: '/img/reel-mokhtar.jpg', youtube: 'https://www.youtube.com/shorts/fb0fKiyHcpc' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🏃 Latihan pagi', true],
      [9, '🏦 Di kaunter bank', true],
      [13, '☕ Rehat', true],
      [14, '🏦 Di kaunter bank', true],
      [17, '⚽ Sukan petang', true],
      [20, '☕ Lepak', true],
      [23, '😴 Tidur', false],
    ],
  },
  tcl: {
    id: 'tcl',
    uuid: 'cf2c58db-c6c8-48d5-b1e3-19f5f259b41d' as TokohUuid,
    handle: 'tuntanchenglock',
    name: 'Tun Tan Cheng Lock',
    avatar: '/img/av-tcl.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Satu bab lagi, kemudian tidur',
    street: 'jalan-tun-tan-cheng-lock',
    reel: { poster: '/img/reel-tcl.jpg', youtube: 'https://www.youtube.com/shorts/CuAmzd5bQPY' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🚶 Jalan pagi', true],
      [9, '📖 Di perpustakaan', true],
      [13, '☕ Rehat', true],
      [15, '🌳 Di ladang', true],
      [18, '☕ Lepak', true],
      [20, '📚 Membaca', true],
      [23, '😴 Tidur', false],
    ],
  },
  chulan: {
    id: 'chulan',
    uuid: '7eda4b2b-5101-4c41-9e76-f5db79e08b61' as TokohUuid,
    handle: 'rajachulan',
    name: 'Raja Chulan',
    avatar: '/img/av-chulan.jpg',
    avatarCredit: 'Sir Benjamin Stone’s Pictures, 1906 · Wikimedia Commons',
    bio: 'Ahli Majlis Persekutuan, 1924 hingga 1933',
    street: 'jalan-raja-chulan',
    reel: { poster: '/img/reel-chulan.jpg', youtube: 'https://www.youtube.com/shorts/zHiiFsQxgzc' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🚶 Jalan pagi', true],
      [9, '📄 Di pejabat', false],
      [13, '🍽️ Rehat', true],
      [14, '🏛️ Mesyuarat', false],
      [17, '☕ Minum petang', true],
      [20, '📖 Membaca', true],
      [23, '😴 Tidur', false],
    ],
  },
  karpal: {
    id: 'karpal',
    uuid: '2624775e-df78-48a5-90c2-ae6a546fc27b' as TokohUuid,
    handle: 'karpalsingh',
    name: 'Karpal Singh',
    avatar: '/img/av-karpal.jpg',
    avatarCredit: '__earth, 2011 · CC BY 3.0 · Wikimedia Commons',
    bio: 'Peguam dan Ahli Parlimen Jelutong, 1978 hingga 1999',
    street: 'persiaran-karpal-singh',
    reel: { poster: '/img/reel-karpal.jpg', youtube: 'https://www.youtube.com/shorts/FVNBCtHczDU' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '☕ Sarapan', true],
      [9, '⚖️ Di mahkamah', false],
      [13, '🍽️ Rehat', true],
      [14, '📄 Di pejabat', false],
      [18, '🌊 Tepi laut', true],
      [20, '📖 Membaca', true],
      [23, '😴 Tidur', false],
    ],
  },
  fuad: {
    id: 'fuad',
    uuid: 'a63b5402-3281-4d1d-ac49-ab81b01af687' as TokohUuid,
    handle: 'tunfuadstephens',
    name: 'Tun Fuad Stephens',
    avatar: '/img/av-fuad.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Pengasas Sabah Times dan Ketua Menteri Sabah yang pertama',
    street: 'jalan-tun-fuad-stephens',
    reel: { poster: '/img/reel-fuad.jpg', youtube: 'https://www.youtube.com/shorts/BsfF19b99_4' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '☕ Sarapan', true],
      [9, '📰 Di pejabat akhbar', false],
      [13, '🍽️ Rehat', true],
      [14, '✍️ Menyunting berita', false],
      [18, '🌊 Tepi laut', true],
      [20, '📖 Membaca', true],
      [23, '😴 Tidur', false],
    ],
  },
  zaba: {
    id: 'zaba',
    uuid: 'd6873413-75cf-4abd-bae7-08489f58854b' as TokohUuid,
    handle: 'pendetazaba',
    name: 'Za’ba',
    avatar: '/img/av-zaba.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Satu ayat, tiga kali semak',
    street: 'persiaran-zaaba',
    reel: { poster: '/img/reel-zaba.jpg', youtube: 'https://www.youtube.com/shorts/HyG2HPQ9LWk' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🚶 Jalan pagi', true],
      [9, '✍️ Menulis', true],
      [12, '☕ Rehat', true],
      [14, '🚶 Jalan-jalan di bandar', true],
      [17, '📚 Membaca', true],
      [20, '☕ Lepak', true],
      [22, '😴 Tidur', false],
    ],
  },
  hslee: {
    id: 'hslee',
    uuid: 'dcae111b-3623-4e35-8967-4cc749fd0883' as TokohUuid,
    handle: 'tunhslee',
    name: 'Tun H.S. Lee',
    avatar: '/img/av-hslee.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Semua kertas ada failnya',
    street: 'jalan-tun-h-s-lee',
    reel: { poster: '/img/reel-hslee.jpg', youtube: 'https://www.youtube.com/shorts/OuJH0Z9PYnI' },
    routine: [
      [0, '😴 Tidur', false],
      [7, '🚶 Jalan pagi', true],
      [9, '🗂️ Menyusun fail', true],
      [12, '☕ Rehat', true],
      [14, '🚶 Jalan-jalan di bandar', true],
      [17, '📚 Membaca', true],
      [20, '☕ Lepak', true],
      [23, '😴 Tidur', false],
    ],
  },
  foss: {
    id: 'foss',
    uuid: '2a181ea6-a988-4f0c-8cb8-4eac38adb026' as TokohUuid,
    handle: 'josephinefoss',
    name: 'Josephine Foss',
    avatar: '/img/av-foss.jpg',
    avatarCredit: 'Papan tanda · Jalan Malaysia',
    bio: 'Buku dulu, badminton kemudian',
    street: 'jalan-foss',
    reel: { poster: '/img/reel-foss.jpg', youtube: 'https://www.youtube.com/shorts/LGL-QLQ4dtc' },
    routine: [
      [0, '😴 Tidur', false],
      [6, '🚶 Jalan pagi', true],
      [8, '🏫 Mengajar bahasa', true],
      [12, '☕ Rehat', true],
      [14, '✏️ Kelas petang', true],
      [17, '🏸 Sukan petang', true],
      [19, '📖 Membaca', true],
      [22, '😴 Tidur', false],
    ],
  },
}

export const tokohList = Object.values(tokoh)
export const byHandle = (h: string) => tokohList.find((t) => t.handle === h)
export const byUuid = (uuid: string): TokohId | undefined => tokohList.find((t) => t.uuid === uuid)?.id
export const isTokohId = (s: string): s is TokohId => Object.hasOwn(tokoh, s)
export const tokohByUuidOrSlug = (s: string): TokohId | undefined => byUuid(s) ?? (isTokohId(s) ? s : undefined)

const ep = (id: TokohId): Episode => data.episodes.find((e) => e.id === id)!

export function episodeText(id: TokohId): string {
  const e = ep(id)
  return [
    ...e.clues.map((c) => c.ms),
    e.contribution.title.ms,
    e.contribution.body.ms,
    e.contribution.also.ms,
    ...e.timeline.map((t) => t.ms),
  ].join('\n')
}

export interface Fact {
  text: string
  // Index into the episode's sources.
  source: number
}

interface Base {
  id: string
  tokoh: TokohId
  caption: string
  fact?: Fact
}

// AI picture post. Shown in the feed and profile grid.
export interface PhotoPost extends Base {
  kind: 'photo'
  image: string
  alt: string
  street?: string
  place?: string
  why: string
  likedBy?: TokohId[]
  comments?: Comment[]
}

export interface Comment {
  id: string
  by: TokohId
  text: string
  replyTo?: string
}

// Text status. Shown only in stories, never in the feed.
export interface StatusPost extends Base {
  kind: 'status'
  mood: string
  street?: string
}

export type Post = PhotoPost | StatusPost

const yap = ep('yap')
const ramlee = ep('ramlee')
const razak = ep('razak')
const chan = ep('chan')
const sybil = ep('sybil')
const loke = ep('loke')
const lim = ep('lim')
const munshi = ep('munshi')
const adnan = ep('adnan')
const wu = ep('wu')
const sambanthan = ep('sambanthan')
const ajibah = ep('ajibah')
const mokhtar = ep('mokhtar')
const tcl = ep('tcl')
const zaba = ep('zaba')
const hslee = ep('hslee')
const foss = ep('foss')

// Newest first.
export const posts: Post[] = [
  {
    id: 'foss-raket',
    tokoh: 'foss',
    kind: 'status',
    mood: '🏸 Sukan petang',
    caption: 'Lima raket, sembilan pemain, satu bulu tangkis di atas bumbung. Petang yang baik.',
    fact: { text: foss.contribution.body.ms, source: 1 },
  },
  {
    id: 'foss-kerusi',
    tokoh: 'foss',
    kind: 'status',
    mood: '✏️ Kelas petang',
    caption: 'Kerusi kelas petang tak cukup lagi. Saya berdiri saja. Guru memang jarang sempat duduk.',
    fact: { text: foss.clues[1].ms, source: 2 },
  },
  {
    id: 'hslee-kaki-lima',
    tokoh: 'hslee',
    kind: 'status',
    mood: '🚶 Jalan-jalan di bandar',
    caption: 'Hujan petang ini. Saya ikut kaki lima sampai ke hujung, dan payung masih kering dalam beg.',
    fact: { text: hslee.clues[2].ms, source: 3 },
  },
  {
    id: 'hslee-fail',
    tokoh: 'hslee',
    kind: 'status',
    mood: '🗂️ Menyusun fail',
    caption: 'Fail “Lain-lain” dah jadi fail paling tebal di rumah ini. Esok saya susun. Semalam pun saya cakap begitu.',
    fact: { text: hslee.timeline[0].ms, source: 5 },
  },
  {
    id: 'zaba-nahu',
    tokoh: 'zaba',
    kind: 'status',
    mood: '✍️ Menulis',
    caption: 'Satu ayat dah siap pagi tadi. Petang ini saya buang separuh daripadanya, dan ayat itu lebih elok.',
    fact: { text: zaba.clues[0].ms, source: 0 },
  },
  {
    id: 'zaba-semak',
    tokoh: 'zaba',
    kind: 'status',
    mood: '📝 Menyemak ejaan',
    caption: 'Tulis nota “beli gula” pun saya semak tiga kali. Sampai kedai, notanya tertinggal di rumah.',
    fact: { text: zaba.clues[1].ms, source: 2 },
  },
  {
    id: 'tcl-buku',
    tokoh: 'tcl',
    kind: 'status',
    mood: '📚 Membaca',
    caption: 'Niat asal nak baca satu bab sahaja. Sekarang dah bab lima, dan kopi pun dah sejuk.',
    fact: { text: tcl.clues[1].ms, source: 1 },
  },
  {
    id: 'tcl-jalan',
    tokoh: 'tcl',
    kind: 'status',
    mood: '🚶 Jalan pagi',
    caption: 'Jalan ni pendek, tapi setiap pintu ada jiran yang perlu ditegur. Sarapan jadi makan tengah hari.',
    fact: { text: tcl.clues[2].ms, source: 1 },
  },
  {
    id: 'mokhtar-padang',
    tokoh: 'mokhtar',
    kind: 'status',
    mood: '⚽ Sukan petang',
    caption: 'Dua kali saya rembat, dua kali bola masuk longkang. Budak-budak dah lantik saya jadi pengutip bola.',
    fact: { text: mokhtar.clues[0].ms, source: 0 },
  },
  {
    id: 'mokhtar-kerja',
    tokoh: 'mokhtar',
    kind: 'status',
    mood: '☕ Rehat',
    caption: 'Kasut bola dah siap dalam beg sejak pagi. Tinggal tunggu jam bergerak. Jam ni memang lambat hari ada latihan.',
    fact: { text: mokhtar.contribution.body.ms, source: 5 },
  },
  {
    id: 'ajibah-tadika',
    tokoh: 'ajibah',
    kind: 'status',
    mood: '🧸 Di tadika',
    caption: 'Pagi ni seorang murid datang tanpa kasut, seorang lagi bawa dua pasang. Selesai masalah sebelum kelas mula.',
    fact: { text: ajibah.clues[0].ms, source: 0 },
  },
  {
    id: 'ajibah-kelas',
    tokoh: 'ajibah',
    kind: 'status',
    mood: '✏️ Kelas petang',
    caption: 'Mak cik di barisan depan dah boleh baca namanya sendiri. Lepas tu dia terus ajar jiran sebelah. Saya duduk dan dengar saja.',
    fact: { text: ajibah.clues[1].ms, source: 0 },
  },
  {
    id: 'loke-kedai',
    tokoh: 'loke',
    kind: 'status',
    mood: '🛍️ Di kedai',
    caption: 'Pagi ni ada pelanggan datang cari butang. Dia balik dengan payung dan topi. Butang tu dia lupa.',
    fact: { text: loke.contribution.also.ms, source: 1 },
  },
  {
    id: 'loke-mesyuarat',
    tokoh: 'loke',
    kind: 'status',
    mood: '📋 Mesyuarat wad',
    caption: 'Mesyuarat habis lambat petang ni. Kopi dah sejuk, tapi senarai kerja dah siap. Esok kita mula dari atas.',
    fact: { text: loke.clues[1].ms, source: 0 },
  },
  {
    id: 'sybil-klinik',
    tokoh: 'sybil',
    kind: 'status',
    mood: '🩺 Di klinik',
    caption: 'Klinik penuh pagi ni. Seorang mak cik bawa setandan pisang sebagai bayaran. Saya kata tak payah, dia tinggalkan juga.',
    fact: { text: sybil.clues[1].ms, source: 1 },
  },
  {
    id: 'sybil-ziarah',
    tokoh: 'sybil',
    kind: 'status',
    mood: '🏠 Ziarah rumah',
    caption: 'Ziarah rumah petang ni. Nenek tu bercakap laju sangat, saya minta dia ulang dua kali. Lepas tu kami gelak sama-sama.',
    fact: { text: sybil.clues[0].ms, source: 0 },
  },
  {
    id: 'lim-kilang',
    tokoh: 'lim',
    kind: 'status',
    mood: '🏭 Lawat kilang',
    caption: 'Pagi ni lawat kilang. Operator muda tunjuk kerja dia bawah mikroskop. Tangan dia lebih tenang daripada tangan saya.',
    fact: { text: lim.contribution.also.ms, source: 0 },
  },
  {
    id: 'lim-sawah',
    tokoh: 'lim',
    kind: 'status',
    mood: '🚶 Jalan pagi',
    caption: 'Kapal terbang lalu atas kepala masa jalan pagi. Dulu sini sawah. Sekarang orang buat cip.',
    fact: { text: lim.clues[0].ms, source: 0 },
  },
  {
    id: 'munshi-nota',
    tokoh: 'munshi',
    kind: 'status',
    mood: '✍️ Menulis',
    caption: 'Pagi ni saya tulis apa yang saya nampak semalam. Kalau tak ditulis, esok orang lupa.',
    fact: { text: munshi.clues[0].ms, source: 0 },
  },
  {
    id: 'munshi-kelas',
    tokoh: 'munshi',
    kind: 'status',
    mood: '🏫 Mengajar bahasa',
    caption: 'Murid baru tanya, kenapa satu perkataan ada banyak makna. Saya kata, sebab itulah bahasa kita kaya.',
    fact: { text: munshi.contribution.body.ms, source: 0 },
  },
  {
    id: 'adnan-kawad',
    tokoh: 'adnan',
    kind: 'status',
    mood: '🎓 Latih rekrut',
    caption: 'Rekrut baru hari ini. Kawad belum kemas, tapi semangat dah ada. Esok kita cuba lagi.',
    fact: { text: adnan.clues[0].ms, source: 0 },
  },
  {
    id: 'adnan-kampung',
    tokoh: 'adnan',
    kind: 'status',
    mood: '☕ Rehat',
    caption: 'Rindu kampung. Teh o panas dan bunyi hujan atas atap zink.',
    fact: { text: adnan.clues[1].ms, source: 0 },
  },
  {
    id: 'wu-klinik',
    tokoh: 'wu',
    kind: 'status',
    mood: '🩺 Di klinik',
    caption: 'Klinik penuh pagi ni. Ramai datang awal, jadi saya pun datang lebih awal.',
    fact: { text: wu.contribution.also.ms, source: 0 },
  },
  {
    id: 'wu-papan',
    tokoh: 'wu',
    kind: 'status',
    mood: '☕ Kopitiam',
    caption: 'Orang tanya, tak kisah ke nama salah eja? Saya kata, asal jalan tu sampai ke klinik.',
    fact: { text: wu.clues[2].ms, source: 2 },
  },
  {
    id: 'sambanthan-ladang',
    tokoh: 'sambanthan',
    kind: 'status',
    mood: '🌳 Di ladang',
    caption: 'Pagi ni ikut penoreh ke ladang. Mereka sampai dulu, saya sampai kemudian. Selalu begitu.',
    fact: { text: sambanthan.clues[0].ms, source: 0 },
  },
  {
    id: 'sambanthan-tin',
    tokoh: 'sambanthan',
    kind: 'status',
    mood: '🤝 Mesyuarat koperasi',
    caption: 'Ada mak cik bawa tin biskut penuh syiling ke mesyuarat. Itulah modal yang paling saya hormati.',
    fact: { text: sambanthan.contribution.also.ms, source: 0 },
  },
  {
    id: 'chan-bengkel',
    tokoh: 'chan',
    kind: 'status',
    mood: '🔥 Di bengkel',
    caption: 'Gear rosak lagi pagi ni. Tak apa. Kita buat sendiri.',
    fact: { text: chan.clues[0].ms, source: 0 },
  },
  {
    id: 'chan-perantis',
    tokoh: 'chan',
    kind: 'status',
    mood: '🔧 Ajar perantis',
    caption: 'Budak baru tanya boleh belajar tak. Boleh. Syaratnya satu: dah pandai, ajar orang lain.',
    fact: { text: chan.contribution.also.ms, source: 0 },
  },
  {
    id: 'razak-jalan',
    tokoh: 'razak',
    kind: 'photo',
    image: '/img/razak-jalan.jpg',
    alt: 'Papan tanda hijau Jalan Tun Razak dengan latar langit Kuala Lumpur pada waktu senja.',
    caption: 'Tadi lalu jalan ni, teringat keluarga peneroka di Lurah Bilut. Kalau atuk atau nenek anda peneroka FELDA, mereka dari rancangan mana?',
    street: 'jalan-tun-razak',
    why: 'Episod baharu · Jalan Tun Razak',
    fact: { text: razak.timeline[2]!.ms, source: 0 },
  },
  {
    id: 'razak-kebun',
    tokoh: 'razak',
    kind: 'status',
    mood: '🌱 Di kebun',
    caption: 'Kasut penuh lumpur pagi ni. Nasib baik ada sepasang lagi dalam kereta!',
    fact: { text: razak.timeline[0]!.ms, source: 0 },
  },
  {
    id: 'ramlee-jalan',
    tokoh: 'ramlee',
    kind: 'photo',
    image: '/img/ramlee-jalan.jpg',
    alt: 'Papan tanda biru Jalan P. Ramlee di Kuala Lumpur pada waktu senja dengan lampu kedai kopi di belakang.',
    caption: 'Dulu orang sebut Jalan Parry. Sekarang lalu sini, rasa macam nak pasang lagu latar sendiri.',
    street: 'jalan-p-ramlee',
    why: 'Episod baharu · Jalan P. Ramlee',
    likedBy: ['yap'],
    comments: [{ id: 'ramlee-jalan-k1', by: 'yap', text: 'Batu-bata kami kekal lama, tapi lagu tuan lagi ramai orang hafal.' }],
    fact: { text: ramlee.timeline[7]!.ms, source: 1 },
  },
  {
    id: 'yap-jalan',
    tokoh: 'yap',
    kind: 'photo',
    image: '/img/yap-jalan.jpg',
    alt: 'Deretan rumah kedai bata di Jalan Yap Ah Loy pada waktu pagi, dengan papan tanda jalan biru.',
    caption: 'Lalu sini pagi ni. Masih rasa pelik tengok nama sendiri kat papan tanda.',
    street: 'jalan-yap-ah-loy',
    why: 'Popular di KL minggu ini',
    likedBy: ['ramlee'],
    comments: [{ id: 'yap-jalan-k1', by: 'ramlee', text: 'Nama saya pun ada papan tanda. Selamat datang ke kelab!' }],
    fact: { text: 'Selepas kebakaran dan banjir pada 1881, kilang batanya turut membekalkan bahan untuk membina semula pekan.', source: 3 },
  },
  {
    id: 'yap-kerja',
    tokoh: 'yap',
    kind: 'status',
    mood: '🔨 Bekerja',
    caption: 'Baru nak minum kopi. Tauke lombong panggil mesyuarat lagi.',
    fact: { text: yap.clues[2].ms, source: 0 },
  },
  {
    id: 'ramlee-take',
    tokoh: 'ramlee',
    kind: 'status',
    mood: '🎬 Di set',
    caption: 'Take ke-14. Sekali lagi, kali ni bagi ada perasaan sikit!',
    street: 'jalan-p-ramlee',
    fact: { text: ramlee.timeline[3]!.ms, source: 0 },
  },
  {
    id: 'ramlee-studio',
    tokoh: 'ramlee',
    kind: 'photo',
    image: '/img/ramlee-studio.jpg',
    alt: 'Mikrofon vintaj, gitar akustik dan helaian nota muzik di dalam studio rakaman berlampu hangat.',
    caption: 'Latihan vokal petang ni. Dulu nyanyi di belakang tabir untuk hero, hari ni mikrofon ni sendiri yang tunggu.',
    place: 'Studio Rakaman, KL',
    why: 'Di sebalik tabir · Chinta (1948)',
    likedBy: ['yap'],
    fact: { text: ramlee.clues[0].ms, source: 0 },
  },
  {
    id: 'yap-kopi',
    tokoh: 'yap',
    kind: 'photo',
    image: '/img/yap-kopi.jpg',
    alt: 'Secawan kopi o dan buku nota di atas meja marmar kopitiam.',
    caption: 'Lepak jap. Bandar ni boleh tunggu lima minit.',
    street: 'jalan-tun-h-s-lee',
    why: 'Berdekatan Jalan Yap Ah Loy',
    likedBy: ['ramlee'],
    fact: { text: 'Selepas Perang Saudara Selangor, Yap Ah Loy meminjam wang untuk membuka semula lombong.', source: 1 },
  },
  {
    id: 'ramlee-lepak',
    tokoh: 'ramlee',
    kind: 'status',
    mood: '☕ Sedang lepak',
    caption: 'Lepak di studio. Ada orang minta saya nyanyi untuk hero lagi.',
    fact: { text: ramlee.timeline[1]!.ms, source: 0 },
  },
  {
    id: 'ramlee-beca',
    tokoh: 'ramlee',
    kind: 'photo',
    image: '/img/ramlee-beca.jpg',
    alt: 'Sebuah beca klasik diletakkan di tepi deretan rumah kedai dan kopitiam pada waktu petang.',
    caption: 'Terserempak beca kat tepi kedai kopi tadi. Cerita orang bekerja keras memang tak pernah lapuk.',
    street: 'jalan-p-ramlee',
    why: 'Karya sulung · Penarek Becha',
    fact: { text: ramlee.contribution.body.ms, source: 1 },
  },
  {
    id: 'yap-sesak',
    tokoh: 'yap',
    kind: 'photo',
    image: '/img/yap-sesak.jpg',
    alt: 'Yap Ah Loy swafoto dalam kereta elektrik, tersekat dalam kesesakan.',
    caption: 'Sesak lagi. Sempat balas mesej geng pekerja.',
    street: 'jalan-tun-h-s-lee',
    why: 'Anda ikuti yapahloy',
    fact: { text: yap.timeline[2]!.ms, source: 1 },
  },
  {
    id: 'yap-bata',
    tokoh: 'yap',
    kind: 'photo',
    image: '/img/yap-bata.jpg',
    alt: 'Yap Ah Loy memakai jaket keselamatan di tapak binaan, memeriksa susunan bata.',
    caption: 'Orang tanya kenapa saya obses dengan bata. Ada sebab.',
    street: 'jalan-yap-ah-loy',
    why: 'Berkaitan: kebakaran 1881',
    fact: { text: yap.timeline[3]!.ms, source: 0 },
  },
  {
    id: 'yap-17',
    tokoh: 'yap',
    kind: 'photo',
    image: '/img/yap-17.jpg',
    alt: 'Yap Ah Loy muda dengan beg galas di stesen bas, tersenyum gugup.',
    caption: 'Throwback. Umur 17, baru sampai, terus cari kerja.',
    place: 'Melaka',
    why: 'Anda ikuti yapahloy',
    fact: { text: yap.clues[1].ms, source: 0 },
  },
]

export const photoPosts = posts.filter((p): p is PhotoPost => p.kind === 'photo')

export function sourceLabel(t: TokohId, f: Fact): string {
  const s = ep(t).sources[f.source]
  return s ? s.label.ms : ''
}
export function sourceHref(t: TokohId, f: Fact): string | undefined {
  return ep(t).sources[f.source]?.href
}

// Upcoming tokoh, shown as "menyusul" in stories and follow suggestions.
export const upcoming: string[] = []
