import { ReelPoster } from '../components/ReelPoster'
import { useUI } from '../components/ui'
import { createFileRoute } from '@tanstack/react-router'
import { tokohList, upcoming } from '../data/tokoh'
import { seo } from '../lib/seo'
import { instagramProfile, youtubeChannel } from '../lib/site'

export const Route = createFileRoute('/reels')({
  head: () =>
    seo({
      title: 'Reels Jalan Malaysia: Filem Pendek Sejarah Nama Jalan',
      description: 'Filem pendek tentang tokoh di sebalik nama jalan di Malaysia, dengan visual dan suara AI. Tonton juga di YouTube dan Instagram.',
      path: '/reels',
      image: tokohList[0].reel.poster,
    }),
  component: Reels,
})

function Reels() {
  const { t, lang } = useUI()
  return (
    <section className="sinfo">
      <div className="reels-heading">
        <h1>Reels</h1>
        <div className="follow-links">
          <a className="shorts-link" href={`${youtubeChannel}/shorts`} target="_blank" rel="noopener">
            <span aria-hidden="true">▶</span>{lang === 'ms' ? 'Ikuti di YouTube' : 'Follow on YouTube'} ↗
          </a>
          <a className="shorts-link" href={instagramProfile} target="_blank" rel="noopener">
            {lang === 'ms' ? 'Ikuti di Instagram' : 'Follow on Instagram'} ↗
          </a>
        </div>
      </div>
      <p className="note">{lang === 'ms' ? 'Filem pendek dengan visual dan suara AI.' : 'Short films with AI visuals and voices.'}</p>
      <div className="rgrid">
        {tokohList.map((person) => <ReelPoster key={person.id} person={person} layout="gallery" />)}
        {upcoming[0] && (
          <div className="rc soon">
            <b>{upcoming[0]}</b>
            <span className="note">{t.episodeSoon}</span>
          </div>
        )}
      </div>
    </section>
  )
}
