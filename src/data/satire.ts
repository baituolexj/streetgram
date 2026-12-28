/** Editorial fiction, deliberately separate from sourced historical episodes and Tokoh. */
export type SatireReel = {
  id: string
  title: { ms: string; en: string }
  caption: { ms: string; en: string }
  /** Fictional setting only. Never a filming location or a map pin. */
  street: string
  setup: { ms: string; en: string }
  poster: string
  file: string
  sha256: string
  duration: number
}

export const satireReels: readonly SatireReel[] = [
  {
    id: 'gaji-masuk-gaji-keluar',
    title: { ms: 'Gaji masuk, gaji keluar', en: 'Payday, gone in a day' },
    caption: {
      ms: 'Hari gaji. Kerja sebulan, gaji bertahan sehari. Pernah rasa macam ni?',
      en: 'Payday. A month’s work, gone in a day. Sound familiar?',
    },
    street: 'jalan-chan-sow-lin',
    setup: {
      ms: 'Seharian dia potong besi di bengkel. Belum sempat minum teh, sewa, ansuran kereta, bil elektrik dan barang dapur dah habiskan gaji.',
      en: 'All day he cuts steel at the workshop. Before his first sip of tea, rent, car payments, electricity and groceries have eaten his pay.',
    },
    poster: '/img/reel-satire-gaji.jpg',
    file: 'gaji-masuk-gaji-keluar-6450fd76.mp4',
    sha256: '6450fd767cc0ff2b294c90c20d922b203d1da9f9a5d71ffd4b192b0188d7f56b',
    duration: 21.25,
  },
]

export const satireBadge = { ms: 'Satira AI · Suasana rekaan', en: 'AI satire · Fictional setting' }
export const satireDisclosure = {
  ms: 'Cerita rekaan berlatar',
  en: 'Fictional story set on',
}
export const footageNotice = {
  ms: 'Visual AI bukan rakaman lokasi sebenar.',
  en: 'AI visuals, no on-location footage.',
}

export const storiesOnStreet = (slug: string) => satireReels.filter(reel => reel.street === slug)
