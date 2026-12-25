import { ReelPoster } from '../components/ReelPoster'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { TokohQuiz } from '../components/TokohQuiz'
import { Plate, useKLHour, useUI } from '../components/ui'
import { streetBySlug } from '../data/streets'
import { byHandle, byUuid, tokoh } from '../data/tokoh'
import { profileFeed } from '../data/feed'
import { loadNpcFeed } from '../lib/npc.functions'
import { moodAt } from '../lib/time'
import { seo, tokohPage } from '../lib/seo'

export const Route = createFileRoute('/tokoh/$profile')({
  loader: async ({ params }) => {
    const id = byUuid(params.profile) ?? byHandle(params.profile)?.id
    if (!id) throw notFound()
    const { serverNow, items, active } = await loadNpcFeed()
    return { id, active: active.includes(id), ...profileFeed(new Date(serverNow), items, id) }
  },
  head: ({ loaderData }) => (loaderData ? seo(tokohPage(tokoh[loaderData.id])) : {}),
  component: Profile,
})

function Profile() {
  const { id, active, photos, statuses } = Route.useLoaderData()
  const t = tokoh[id]
  const ui = useUI()
  const hour = useKLHour()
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
          {active && <div className="note">{hour === null ? ' ' : `${moodAt(t, hour).label} · sekarang`}</div>}
        </div>
      </div>
      <p className="bio">
        {t.bio}. Profil rekaan oleh Jalan Malaysia untuk memperkenalkan kisah {t.name}.
      </p>
      {s && (
        <>
          <p>
            <Link to="/jalan/$slug" params={{ slug: s.slug }}>Siapa {t.name}? Baca kisah dan sumbernya</Link>
          </p>
          <p>
            <Plate name={s.plate} kind={s.kind} to={s.slug} />
          </p>
        </>
      )}
      {active && (
        <div className="btns">
          <button className="shopbtn" aria-pressed={f} onClick={() => ui.toggleFollow(t.uuid)}>
            {f ? 'Diikuti ✓' : 'Ikuti'}
          </button>
        </div>
      )}
      {active && <TokohQuiz key={id} id={id} />}
      <div className="ptabs">
        <span className="on">▦ HANTARAN</span>
        <Link to="/reels">▶ REELS</Link>
        <Link to="/jalan/$slug" params={{ slug: t.street }}>⚑ {ui.t.navJalan.toUpperCase()}</Link>
      </div>
      <div className="grid">
        <ReelPoster person={t} layout="grid" />
        {photos.map((p) => (
          <Link key={p.id} to="/p/$id" params={{ id: p.id }} className="gridlink" style={p.video ? undefined : { backgroundImage: `url(${p.image})` }} aria-label={p.alt}>
            {p.video && <video src={p.video} muted playsInline preload="metadata" />}
          </Link>
        ))}
      </div>
      {active && photos.length === 0 && <p className="note">Hantaran foto pertama menyusul.</p>}
      {statuses.length > 0 && (
        <>
          <div className="ptabs">
            <span className="on">❝ {ui.t.statuses.toUpperCase()}</span>
          </div>
          <div className="grid">
            {statuses.map((st) => (
              <Link key={st.id} to="/p/$id" params={{ id: st.id }} className="stc">
                {st.publishAt !== undefined && 'AI · '}{st.caption}
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
