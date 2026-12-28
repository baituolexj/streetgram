import { RiArrowRightUpLine, RiYoutubeFill } from 'react-icons/ri'
import { ReelPoster } from '../components/ReelPoster'
import { useUI } from '../components/ui'
import { SatireGallery } from '../components/SatireReel'
import { createFileRoute, Link } from '@tanstack/react-router'
import { satireReels } from '../data/satire'
import { tokohList, upcoming } from '../data/tokoh'
import { seo } from '../lib/seo'
import { instagramProfile, youtubeChannel } from '../lib/site'

export const Route = createFileRoute('/reels')({
  validateSearch: (s: Record<string, unknown>): { series?: 'hari-ini' } =>
    s.series === 'hari-ini' ? { series: 'hari-ini' } : {},
  head: ({ match }) => match.search.series === 'hari-ini'
    ? seo({
        title: 'Jalan Hari Ini · Malaysia, Boleh… tahan?',
        description: 'Satira AI tentang kehidupan di Malaysia. Suasana dan peristiwa rekaan.',
        path: '/reels?series=hari-ini',
        image: satireReels[0]?.poster,
        noindex: true,
      })
    : seo({
        title: 'Reels Jalan Malaysia: Filem Pendek Sejarah Nama Jalan',
        description: 'Filem pendek tentang tokoh di sebalik nama jalan di Malaysia, dengan visual dan suara AI. Tonton juga di YouTube dan Instagram.',
        path: '/reels',
        image: tokohList[0].reel.poster,
      }),
  component: Reels,
})

function Reels() {
  const { t, lang } = useUI()
  const today = Route.useSearch().series === 'hari-ini'
  return (
    <section className="sinfo">
      <div className="reels-heading">
        <h1>Reels</h1>
        <div className="follow-links">
          <a className="shorts-link" href={`${youtubeChannel}/shorts`} target="_blank" rel="noopener">
            <RiYoutubeFill aria-hidden="true" color="#c51911" size={22} />{lang === 'ms' ? 'Ikuti di YouTube' : 'Follow on YouTube'} <RiArrowRightUpLine aria-hidden="true" />
          </a>
          <a className="shorts-link" href={instagramProfile} target="_blank" rel="noopener">
            {lang === 'ms' ? 'Ikuti di Instagram' : 'Follow on Instagram'} <RiArrowRightUpLine aria-hidden="true" />
          </a>
        </div>
      </div>
      <nav className="reel-series" aria-label={lang === 'ms' ? 'Siri Reels' : 'Reel series'}>
        <Link to="/reels" search={{}} activeOptions={{ exact: true }}>Jalan Dulu</Link>
        <Link to="/reels" search={{ series: 'hari-ini' }}>Jalan Hari Ini</Link>
      </nav>
      {today ? <SatireGallery /> : <>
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
      </>}
    </section>
  )
}
