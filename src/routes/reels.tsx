import { ComicLink } from '../components/ComicLink'
import { ReelPoster } from '../components/ReelPoster'
import { useUI } from '../components/ui'
import { createFileRoute } from '@tanstack/react-router'
import { tokohList, upcoming } from '../data/tokoh'

export const Route = createFileRoute('/reels')({
  head: () => ({ meta: [{ title: 'Reels · streetgram' }] }),
  component: Reels,
})

function Reels() {
  const { t, lang } = useUI()
  return (
    <section className="sinfo">
      <div className="reels-heading">
        <h1>Reels</h1>
        <a className="shorts-link" href="https://www.youtube.com/@liongkhaijiet5014/shorts" target="_blank" rel="noopener">
          <span aria-hidden="true">▶</span>{lang === 'ms' ? 'Ikuti di YouTube' : 'Follow on YouTube'} ↗
        </a>
      </div>
      <p className="note">{lang === 'ms' ? 'Filem pendek dengan visual dan suara AI.' : 'Short films with AI visuals and voices.'}</p>
      <div className="rgrid">
        {tokohList.map((person) => (
          <div key={person.id} className="reel-entry">
            <ReelPoster person={person} layout="gallery" />
            <ComicLink person={person} />
          </div>
        ))}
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
