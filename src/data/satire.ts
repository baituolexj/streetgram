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
      ms: 'Seharian dia potong besi di bengkel. Di warung, dia buka sampul gaji. Giliran gaji pula kena potong.',
      en: 'All day he cuts steel at the workshop. Over tea, he opens his pay envelope. Now it’s his pay that’s been cut.',
    },
    poster: '/img/reel-satire-gaji.jpg',
    file: 'gaji-masuk-gaji-keluar-0c5c96f7.mp4',
    sha256: '0c5c96f7062e573bb380fb3caba3f5e3444364b45301b1dae43ec3e5dcd43999',
    duration: 16,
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
