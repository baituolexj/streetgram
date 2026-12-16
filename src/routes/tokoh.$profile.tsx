import { ReelPoster } from '../components/ReelPoster'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { Plate, useKLHour, useUI } from '../components/ui'
import { streetBySlug } from '../data/streets'
import { byHandle, byUuid, photoPosts, tokoh } from '../data/tokoh'
import { moodAt } from '../lib/time'

export const Route = createFileRoute('/tokoh/$profile')({
  loader: ({ params }) => {
    const id = byUuid(params.profile) ?? byHandle(params.profile)?.id
    if (!id) throw notFound()
    return { id }
  },
  head: ({ loaderData }) => {
    const t = loaderData && tokoh[loaderData.id]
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
  const t = tokoh[Route.useLoaderData().id]
  const ui = useUI()
  const hour = useKLHour()
  const mine = photoPosts.filter((p) => p.tokoh === t.id)
  const s = streetBySlug(t.street)
  const f = ui.follow.has(t.uuid)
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
          <Plate name={s.plate} kind={s.kind} to={s.slug} />
        </p>
      )}
      <div className="btns">
        <button className="shopbtn" aria-pressed={f} onClick={() => ui.toggleFollow(t.uuid)}>
          {f ? 'Diikuti ✓' : 'Ikuti'}
        </button>
      </div>
      <div className="ptabs">
        <span className="on">▦ HANTARAN</span>
        <Link to="/reels">▶ REELS</Link>
        <Link to="/jalan/$slug" params={{ slug: t.street }}>⚑ {ui.t.navJalan.toUpperCase()}</Link>
      </div>
      <div className="grid">
        <ReelPoster person={t} layout="grid" />
        {mine.map((p) => (
          <Link key={p.id} to="/" hash={p.id} className="gridlink" style={{ backgroundImage: `url(${p.image})` }} aria-label={p.alt} />
        ))}
      </div>
      {mine.length === 0 && <p className="note">Hantaran foto pertama menyusul.</p>}
    </section>
  )
}
