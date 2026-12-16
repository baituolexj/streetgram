import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import type { MouseEvent, PointerEvent } from 'react'
import { JalanMap } from '../components/JalanMap'
import { Plate, zoomThrough } from '../components/ui'
import leafletCss from 'leaflet/dist/leaflet.css?url'
import { streets } from '../data/streets'
import { tokoh } from '../data/tokoh'

export const Route = createFileRoute('/jalan/')({
  head: () => ({ meta: [{ title: 'Jalan · streetgram' }], links: [{ rel: 'stylesheet', href: leafletCss }] }),
  component: JalanIndex,
})

function JalanIndex() {
  const navigate = useNavigate()
  const open = streets.filter((s) => !s.soon)
  const soon = streets.filter((s) => s.soon)
  const go = (slug: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    const plate = e.currentTarget.querySelector<HTMLElement>('.plate')
    if (!plate) return
    e.preventDefault()
    zoomThrough(plate, () => navigate({ to: '/jalan/$slug', params: { slug } }))
  }
  const reel = (play: boolean) => (e: PointerEvent<HTMLAnchorElement>) => {
    const v = e.currentTarget.querySelector('video')
    if (!v || e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (play) void v.play().catch(() => {})
    else v.pause()
  }
  return (
    <section className="sinfo">
      <h1>Jalan</h1>
      <p className="jsub">Setiap papan tanda ada orangnya. Ketik jalan untuk kenal siapa.</p>
      <JalanMap streets={streets} />
      <div className="wall">
        {open.map((s) => {
          const t = s.tokoh && tokoh[s.tokoh]
          return (
            <Link key={s.slug} to="/jalan/$slug" params={{ slug: s.slug }} className="wcell" onClick={go(s.slug)} onPointerEnter={reel(true)} onPointerLeave={reel(false)}>
              <div className="wthumb" style={{ backgroundImage: `url(${s.standIn})` }}>
                {t && <video src={`/api/video?file=${t.reel.file}`} muted loop playsInline preload="none" aria-hidden onPlaying={(e) => e.currentTarget.classList.add('on')} onPause={(e) => e.currentTarget.classList.remove('on')} />}
              </div>
              <div className="wtext">
                <Plate name={s.plate} kind={s.kind} />
                {t && <div className="wwho"><img src={t.avatar} alt="" /><span>Dinamakan sempena <b>{t.name}</b></span></div>}
                <small>{s.line}</small>
              </div>
              <span className="wgo" aria-hidden>→</span>
            </Link>
          )
        })}
      </div>
      <h2 className="wsoon-title">Menyusul <span>{soon.length} jalan lagi</span></h2>
      <div className="wsoon">
        {soon.map((s) => (
          <Link key={s.slug} to="/jalan/$slug" params={{ slug: s.slug }} className="wcell lock" onClick={go(s.slug)}>
            <Plate name={s.plate} kind={s.kind} />
            {s.oldName && <small>dulu <s>{s.oldName}</s></small>}
          </Link>
        ))}
      </div>
    </section>
  )
}
