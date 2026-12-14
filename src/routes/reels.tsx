import { Link, createFileRoute } from '@tanstack/react-router'
import { tokohList, upcoming } from '../data/tokoh'

export const Route = createFileRoute('/reels')({
  head: () => ({ meta: [{ title: 'Reels · Jalan Siapa?' }] }),
  component: Reels,
})

function Reels() {
  return (
    <section className="sinfo">
      <h1>Reels</h1>
      <p className="note">Filem pendek 50 saat. Dramatisasi dengan visual dan suara AI.</p>
      <div className="rgrid">
        {tokohList.map((t) => (
          <Link key={t.id} to="/tokoh/$handle" params={{ handle: t.handle }} className="rc">
            <img src={t.reel.poster} alt={`Poster filem ${t.name}`} />
            <span className="play">
              <span>▶</span>
            </span>
            <span className="dur">0:{t.reel.seconds}</span>
            <b>{t.name}</b>
          </Link>
        ))}
        <div className="rc soon">
          <b>{upcoming[0]}</b>
          <span className="note">Menyusul</span>
        </div>
      </div>
    </section>
  )
}
