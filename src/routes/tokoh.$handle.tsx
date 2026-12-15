import { useReelLink } from '../lib/useReels'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { Plate, useKLHour, useUI } from '../components/ui'
import { streetBySlug } from '../data/streets'
import { byHandle, photoPosts } from '../data/tokoh'
import { moodAt } from '../lib/time'

export const Route = createFileRoute('/tokoh/$handle')({
  loader: ({ params }) => {
    const t = byHandle(params.handle)
    if (!t) throw notFound()
    return { id: t.id }
  },
  head: ({ params }) => {
    const t = byHandle(params.handle)
    return {
      meta: t
        ? [
            { title: `${t.name} (@${t.handle}) · streetgram` },
            { property: 'og:title', content: `${t.name} · akaun fiksyen` },
            { property: 'og:image', content: t.reel.poster },
          ]
        : [],
    }
  },
  component: Profile,
})

function Profile() {
  const { handle } = Route.useParams()
  const t = byHandle(handle)!
  const ui = useUI()
  const hour = useKLHour()
  const mine = photoPosts.filter((p) => p.tokoh === t.id)
  const s = streetBySlug(t.street)
  const f = ui.follow.has(t.id)
  const yt = useReelLink(t)
  return (
    <section className="prof">
      <div className="hd">
        <img src={t.avatar} alt={`Potret ${t.name}`} title={t.avatarCredit} />
        <div>
          <h1>{t.name}</h1>
          <div className="h">
            @{t.handle} <span className="fic">AKAUN FIKSYEN</span>
          </div>
          <div className="note">{hour === null ? ' ' : `${moodAt(t, hour).label} · sekarang`}</div>
        </div>
      </div>
      <p className="bio">
        {t.bio}. Profil rekaan oleh Jalan Malaysia untuk memperkenalkan kisah {t.name}.
      </p>
      {s && (
        <p>
          <Plate name={s.plate} to={s.slug} />
        </p>
      )}
      <div className="btns">
        <button className="shopbtn" aria-pressed={f} onClick={() => ui.toggleFollow(t.id)}>
          {f ? 'Diikuti ✓' : 'Ikuti'}
        </button>
        {yt && (
          <a className="shopbtn" style={{ background: 'var(--ink)', textDecoration: 'none' }} href={yt} target="_blank" rel="noopener">
            YouTube
          </a>
        )}
      </div>
      <div className="ptabs">
        <span className="on">▦ HANTARAN</span>
        <span>▶ REELS</span>
        <span>⚑ JALAN</span>
      </div>
      <div className="grid">
        <button className="tall" style={{ backgroundImage: `url(${t.reel.poster})` }} aria-label={`Reel ${t.name}`}>
          <span className="badge">📌 ▶</span>
        </button>
        {mine.map((p) => (
          <Link key={p.id} to="/" hash={p.id} className="gridlink" style={{ backgroundImage: `url(${p.image})` }} aria-label={p.alt} />
        ))}
      </div>
      {mine.length === 0 && <p className="note">Hantaran foto pertama menyusul.</p>}
    </section>
  )
}
