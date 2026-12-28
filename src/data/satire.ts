/** Editorial fiction, deliberately separate from sourced historical episodes and Tokoh. */
export type SatireReel = {
  id: string
  title: { ms: string; en: string }
  caption: { ms: string; en: string }
  city: string
  /** An editorial connection, never a claim that generated footage was filmed here. */
  inspiredByStreet?: string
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
    city: 'Kuala Lumpur',
    poster: '/img/reel-satire-gaji.jpg',
    file: 'gaji-masuk-gaji-keluar-0c5c96f7.mp4',
    sha256: '0c5c96f7062e573bb380fb3caba3f5e3444364b45301b1dae43ec3e5dcd43999',
    duration: 16,
  },
]

export const satireBadge = { ms: 'Satira AI · Suasana rekaan', en: 'AI satire · Fictional setting' }
export const satireDisclosure = {
  ms: 'Kisah rekaan tentang kehidupan hari ini. Visual dan bunyi dijana AI. Lokasi dan peristiwa direka.',
  en: 'A fictional story of everyday life. AI-generated visuals and sound. Locations and events are fictional.',
}
