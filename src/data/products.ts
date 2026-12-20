// Kedai catalogue. To sell a new comic: publish it on Gumroad, add an entry here with its
// /l/ link and a 1005x565 image in public/img, and deploy. /admin → Terbit can still
// override or clear any link without a deploy.
type T = { ms: string; en: string }

export const GUMROAD_FOLLOW = { action: 'https://gumroad.com/follow_from_embed_form', sellerId: '7354078444716' } as const

export interface Product {
  /** URL key (/kedai?product=…) and the key used in Terbit. 'comic' is kept for the first comic. */
  id: string
  kind: 'comic' | 'cards'
  title: string
  /** tokoh handle the product belongs to, if any */
  tokoh?: string
  price: string
  /** Gumroad link once published. Leave out to show "available soon". */
  url?: string
  image: string
  width: number
  height: number
  short: T
  meta: T
  blurb: T
  alt: T
}

const comicMeta: T = { ms: 'PDF · 10 muka surat · BM / 中文', en: 'PDF · 10 pages · Malay / 中文' }

export const products: Product[] = [
  {
    id: 'comic',
    kind: 'comic',
    title: 'Ada Kerja Tak?',
    tokoh: 'yapahloy',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/zgsgqn',
    image: '/img/ada-kerja-tak.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Yap Ah Loy', en: 'Yap Ah Loy comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Pada usia 17 tahun, Yap Ah Loy tiba di Melaka untuk mencari kerja. Bagaimana namanya boleh tertera pada papan tanda jalan di Kuala Lumpur?',
      en: 'Yap Ah Loy arrived in Melaka at 17 looking for work. How did his name end up on a Kuala Lumpur street sign?',
    },
    alt: { ms: 'Kulit komik Ada Kerja Tak? dalam BM dan bahasa Cina', en: 'Ada Kerja Tak? comic covers in Malay and Chinese' },
  },
  {
    id: 'suara-siapa',
    kind: 'comic',
    title: 'Suara Siapa?',
    tokoh: 'p.ramlee',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/hxubkm',
    image: '/img/suara-siapa.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik P. Ramlee', en: 'P. Ramlee comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Budak Pulau Pinang yang membawa biolanya ke mana-mana. Bagaimana suaranya sampai ke layar perak, dan namanya ke Jalan Parry?',
      en: 'A Penang boy who took his violin everywhere. How did his voice reach the silver screen, and his name replace Jalan Parry?',
    },
    alt: { ms: 'Kulit komik Suara Siapa? dalam BM dan bahasa Cina', en: 'Suara Siapa? comic covers in Malay and Chinese' },
  },
  {
    id: 'tanah-ni-untuk-siapa',
    kind: 'comic',
    title: 'Tanah Ni Untuk Siapa?',
    tokoh: 'tunrazak',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/bbramh',
    image: '/img/tanah-ni-untuk-siapa.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Tun Razak & FELDA', en: 'Tun Razak & FELDA comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Mak Som menoreh getah di kebun orang lain. Kemudian FELDA ditubuhkan, dan keluarganya membuka hutan untuk tanah sendiri.',
      en: 'Mak Som tapped rubber on someone else’s land. Then FELDA was founded, and her family cleared the forest for land of their own.',
    },
    alt: { ms: 'Kulit komik Tanah Ni Untuk Siapa? dalam BM dan bahasa Cina', en: 'Tanah Ni Untuk Siapa? comic covers in Malay and Chinese' },
  },
  {
    id: 'kita-buat-sendiri',
    kind: 'comic',
    title: 'Kita Buat Sendiri!',
    tokoh: 'chansowlin',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/fqkwfc',
    image: '/img/kita-buat-sendiri.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Chan Sow Lin', en: 'Chan Sow Lin comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Mesin lombong rosak lagi, dan alat ganti datang dari jauh. Bagaimana kilang besi Chan Sow Lin mengajar Kuala Lumpur membuat alat sendiri?',
      en: 'The mine machines broke again, and spare parts came from far away. How did Chan Sow Lin\u2019s ironworks teach Kuala Lumpur to make its own?',
    },
    alt: { ms: 'Kulit komik Kita Buat Sendiri! dalam BM dan bahasa Cina', en: 'Kita Buat Sendiri! comic covers in Malay and Chinese' },
  },
  {
    id: 'cards',
    kind: 'cards',
    title: 'Jalan Siapa?',
    price: 'RM 15',
    image: '/img/jalan-siapa-sample.png',
    width: 815,
    height: 860,
    short: { ms: '12 kad kuiz KL', en: '12 KL quiz cards' },
    meta: { ms: '12 kad kuiz cetak · Kuala Lumpur', en: '12 printable quiz cards · Kuala Lumpur' },
    blurb: {
      ms: 'Baca petunjuk satu demi satu. Boleh teka nama jalan sebelum petunjuk ketiga?',
      en: 'Read the clues one at a time. Can you name the street before the third clue?',
    },
    alt: { ms: 'Contoh kad 01 dengan tiga petunjuk tentang jalan di KL', en: 'Sample card 01 with three clues about a KL street' },
  },
]

// Only promote comics with a published listing. Checkout overrides still resolve in Kedai.
export const publishedComic = (handle: string) =>
  products.find((p) => p.kind === 'comic' && p.tokoh === handle && p.url)

export const productIds = products.map((p) => p.id)
export const productById = (id?: string) => products.find((p) => p.id === id)
