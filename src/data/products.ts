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
    id: 'sepuluh-ringgit-sebulan',
    kind: 'comic',
    title: 'Sepuluh Ringgit Sebulan?',
    tokoh: 'tunsambanthan',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/ertmal',
    image: '/img/sepuluh-ringgit-sebulan.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Tun Sambanthan', en: 'Tun Sambanthan comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Ladang getah dijual sekeping-sekeping, dan pekerja takut hilang rumah. Bagaimana sepuluh ringgit sebulan boleh membeli sebuah ladang?',
      en: 'Rubber estates were being sold off lot by lot, and workers feared losing their homes. How could ten dollars a month buy an estate?',
    },
    alt: { ms: 'Kulit komik Sepuluh Ringgit Sebulan? dalam BM dan bahasa Cina', en: 'Sepuluh Ringgit Sebulan? comic covers in Malay and Chinese' },
  },
  {
    id: 'pakai-pelitup',
    kind: 'comic',
    title: 'Pakai Pelitup!',
    tokoh: 'drwulienteh',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/wjlmpc',
    image: '/img/pakai-pelitup.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Dr Wu Lien Teh', en: 'Dr Wu Lien Teh comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Harbin, Disember 1910. Wabak merebak melalui udara. Bagaimana doktor dari Pulau Pinang mengajak orang ramai memakai pelitup?',
      en: 'Harbin, December 1910. A plague was spreading through the air. How did a doctor from Penang get people to wear masks?',
    },
    alt: { ms: 'Kulit komik Pakai Pelitup! dalam BM dan bahasa Cina', en: 'Pakai Pelitup! comic covers in Malay and Chinese' },
  },
  {
    id: 'siapa-di-bukit-chandu',
    kind: 'comic',
    title: 'Siapa di Bukit Chandu?',
    tokoh: 'leftenanadnan',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/kwdlq',
    image: '/img/siapa-di-bukit-chandu.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Leftenan Adnan', en: 'Leftenan Adnan comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Barisan askar menghampiri Bukit Chandu, tetapi ada yang tidak kena. Apa yang Adnan dan rakan-rakannya nampak?',
      en: 'A line of soldiers approached Bukit Chandu, but something was off. What did Adnan and his comrades notice?',
    },
    alt: { ms: 'Kulit komik Siapa di Bukit Chandu? dalam BM dan bahasa Cina', en: 'Siapa di Bukit Chandu? comic covers in Malay and Chinese' },
  },
  {
    id: 'lampu-di-papan',
    kind: 'comic',
    title: 'Lampu di Papan',
    tokoh: 'sybilkathigasu',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/vzople',
    image: '/img/lampu-di-papan.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Sybil Kathigasu', en: 'Sybil Kathigasu comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Semasa pendudukan Jepun, pesakit datang ke klinik di Papan pada waktu malam. Siapa yang membuka pintu untuk mereka?',
      en: 'During the Japanese occupation, patients came to a clinic in Papan at night. Who opened the door to them?',
    },
    alt: { ms: 'Kulit komik Lampu di Papan dalam BM dan bahasa Cina', en: 'Lampu di Papan comic covers in Malay and Chinese' },
  },
  {
    id: 'dari-jala-ke-cip',
    kind: 'comic',
    title: 'Dari Jala ke Cip',
    tokoh: 'drlimchongeu',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/wcwxyt',
    image: '/img/dari-jala-ke-cip.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Tun Dr Lim Chong Eu', en: 'Tun Dr Lim Chong Eu comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Pulau Pinang perlukan kerja. Bagaimana Bayan Lepas berubah menjadi tempat orang membuat cip?',
      en: 'Penang needed jobs. How did Bayan Lepas become a place where people make chips?',
    },
    alt: { ms: 'Kulit komik Dari Jala ke Cip dalam BM dan bahasa Cina', en: 'Dari Jala ke Cip comic covers in Malay and Chinese' },
  },
  {
    id: 'siapa-catat-dentuman-itu',
    kind: 'comic',
    title: 'Siapa Catat Dentuman Itu?',
    tokoh: 'munsyiabdullah',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/zxpvda',
    image: '/img/siapa-catat-dentuman-itu.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Munsyi Abdullah', en: 'Munsyi Abdullah comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Pada 1807, kota lama Melaka diletupkan. Bagaimana kita masih tahu apa yang berlaku hari itu?',
      en: 'In 1807 the old Melaka fort was blown up. How do we still know what happened that day?',
    },
    alt: { ms: 'Kulit komik Siapa Catat Dentuman Itu? dalam BM dan bahasa Cina', en: 'Siapa Catat Dentuman Itu? comic covers in Malay and Chinese' },
  },
  {
    id: 'siapa-nak-ganti',
    kind: 'comic',
    title: 'Siapa Nak Ganti?',
    tokoh: 'saloma',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/eegqfv',
    image: '/img/siapa-nak-ganti.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Saloma', en: 'Saloma comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Radio Malaya perlukan pengganti untuk seorang penyanyi. Siapa yang tampil ke mikrofon?',
      en: 'Radio Malaya needed someone to stand in for a singer. Who stepped up to the microphone?',
    },
    alt: { ms: 'Kulit komik Siapa Nak Ganti? dalam BM dan bahasa Cina', en: 'Siapa Nak Ganti? comic covers in Malay and Chinese' },
  },
  {
    id: 'secawan-air-di-wad-tai-wah',
    kind: 'comic',
    title: 'Secawan Air di Wad Tai Wah',
    tokoh: 'lokechowkit',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/bcjolh',
    image: '/img/secawan-air-di-wad-tai-wah.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Loke Chow Kit', en: 'Loke Chow Kit comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Ramai orang kenal nama Chow Kit. Apa yang dia dan Low Leong Gan minta untuk pesakit Wad Tai Wah pada 1916?',
      en: 'Many people know the name Chow Kit. What did he and Low Leong Gan ask for on behalf of the Tai Wah ward patients in 1916?',
    },
    alt: { ms: 'Kulit komik Secawan Air di Wad Tai Wah dalam BM dan bahasa Cina', en: 'Secawan Air di Wad Tai Wah comic covers in Malay and Chinese' },
  },
  {
    id: 'berapa-harga-tiket',
    kind: 'comic',
    title: 'Berapa Harga Tiket?',
    tokoh: 'sudirman',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/jhpend',
    image: '/img/berapa-harga-tiket.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Sudirman', en: 'Sudirman comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Tahun 1986, Sudirman menyanyi di tengah jalan di Chow Kit. Berapa harga tiketnya?',
      en: 'In 1986 Sudirman sang in the middle of a street in Chow Kit. How much was a ticket?',
    },
    alt: { ms: 'Kulit komik Berapa Harga Tiket? dalam BM dan bahasa Cina', en: 'Berapa Harga Tiket? comic covers in Malay and Chinese' },
  },
  {
    id: 'kasut-siapa-di-tangga',
    kind: 'comic',
    title: 'Kasut Siapa di Tangga?',
    tokoh: 'ajibahabol',
    price: 'RM 7.99',
    url: 'https://baituolexj.gumroad.com/l/aqqwvv',
    image: '/img/kasut-siapa-di-tangga.png',
    width: 1005,
    height: 565,
    short: { ms: 'Komik Ajibah Abol', en: 'Ajibah Abol comic' },
    meta: comicMeta,
    blurb: {
      ms: 'Setiap pagi ada kasut kecil di tepi tangga sebuah rumah di Kuching. Siapa yang belajar di bawah rumah itu?',
      en: 'Every morning there were small shoes by the steps of a house in Kuching. Who was learning underneath it?',
    },
    alt: { ms: 'Kulit komik Kasut Siapa di Tangga? dalam BM dan bahasa Cina', en: 'Kasut Siapa di Tangga? comic covers in Malay and Chinese' },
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
