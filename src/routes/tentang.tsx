import { createFileRoute } from '@tanstack/react-router'
import { useUI } from '../components/ui'
import { seo } from '../lib/seo'
import { instagramProfile, youtubeChannel } from '../lib/site'

export const Route = createFileRoute('/tentang')({
  head: () =>
    seo({
      title: 'Tentang Jalan Malaysia: Sumber, Fiksyen dan AI',
      description: 'Dari mana fakta di laman ini datang, bahagian mana yang rekaan, di mana AI digunakan, dan cara menghantar pembetulan.',
      path: '/tentang',
    }),
  component: About,
})

const text = {
  ms: {
    title: 'Tentang Jalan Malaysia',
    intro: 'Kami mencari siapa di sebalik nama jalan di Malaysia. Setiap kisah ada filem pendek dan halaman jalannya sendiri.',
    channel: 'Tonton di YouTube',
    instagram: 'Ikuti di Instagram',
    facts: 'Fakta',
    factsBody: 'Setiap halaman jalan menyenaraikan sumbernya supaya anda boleh semak sendiri. Bahagian “Sebenarnya” pada hantaran memetik teks bersumber itu.',
    fiction: 'Fiksyen',
    fictionBody: 'Profil, hantaran dan perbualan tokoh ialah rekaan. Tokoh sebenar tidak pernah menulisnya. Sebahagiannya ditulis oleh AI dan dilabel begitu.',
    ai: 'Filem dan gambar',
    aiBody: 'Filem pendek menggunakan visual dan suara AI. Itu dramatisasi, bukan rakaman sejarah. Gambar pada hantaran tokoh juga dijana AI. Foto jalan yang sebenar disertakan dengan kreditnya.',
    credits: 'Kredit foto',
    fix: 'Pembetulan',
    fixBody: 'Jumpa fakta yang salah? Beritahu kami dan sertakan sumbernya.',
    report: 'Hantar pembetulan di GitHub',
  },
  en: {
    title: 'About Jalan Malaysia',
    intro: 'We find out who Malaysia’s streets are named after. Each story has a short film and a street page of its own.',
    channel: 'Watch on YouTube',
    instagram: 'Follow on Instagram',
    facts: 'Facts',
    factsBody: 'Every street page lists its sources so you can check them yourself. The “Actually” part of a post quotes that sourced text.',
    fiction: 'Fiction',
    fictionBody: 'The profiles, posts and conversations are made up. The real people never wrote them. Some are written by AI and labelled that way.',
    ai: 'Films and pictures',
    aiBody: 'The short films use AI visuals and voices. They are dramatizations, not historical footage. The pictures in the characters’ posts are AI-made too. Real street photographs carry their credits.',
    credits: 'Photo credits',
    fix: 'Corrections',
    fixBody: 'Found a wrong fact? Tell us and include the source.',
    report: 'Send a correction on GitHub',
  },
}

function About() {
  const t = text[useUI().lang]
  return (
    <section className="sinfo about">
      <h1>{t.title}</h1>
      <p>
        {t.intro} <a href={youtubeChannel} target="_blank" rel="noopener">{t.channel}</a>{' · '}
        <a href={instagramProfile} target="_blank" rel="noopener">{t.instagram}</a>
      </p>
      <h2>{t.facts}</h2>
      <p>{t.factsBody}</p>
      <h2>{t.fiction}</h2>
      <p>{t.fictionBody}</p>
      <h2>{t.ai}</h2>
      <p>{t.aiBody} <a href="/img/CREDITS.txt" target="_blank" rel="noopener">{t.credits}</a></p>
      <h2>{t.fix}</h2>
      <p>{t.fixBody} <a href="https://github.com/baituolexj/streetgram/issues/new/choose" target="_blank" rel="noopener">{t.report}</a></p>
    </section>
  )
}
