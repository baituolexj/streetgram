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
      <h1>Reels</h1>
      <p className="note">{lang === 'ms' ? 'Filem pendek dengan visual dan suara AI.' : 'Short films with AI visuals and voices.'}</p>
      <div className="rgrid">
        {tokohList.map((person) => <ReelPoster key={person.id} person={person} layout="gallery" />)}
        <div className="rc soon">
          <b>{upcoming[0]}</b>
          <span className="note">{t.episodeSoon}</span>
        </div>
      </div>
    </section>
  )
}
