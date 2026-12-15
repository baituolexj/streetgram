import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import { Plate } from '../components/ui'
import { RealPhotos } from '../components/RealPhotos'
import { UploadBox } from '../components/UploadBox'
import { mapsLink, streetBySlug, streetViewEmbed, titleCase, type Street } from '../data/streets'
import { photoPosts, tokoh } from '../data/tokoh'

// Public Maps Embed API key. Restrict it to your domains in Google Cloud.
const EMBED_KEY = import.meta.env.VITE_GMAPS_EMBED_KEY as string | undefined

export const Route = createFileRoute('/jalan/$slug')({
  loader: ({ params }) => {
    if (!streetBySlug(params.slug)) throw notFound()
    return null
  },
  head: ({ params }) => {
    const s = streetBySlug(params.slug)
    if (!s) return {}
    const name = titleCase(s.plate)
    return {
      meta: [
        { title: `${name} · streetgram` },
        { property: 'og:title', content: `${name}: siapa di sebalik nama jalan ini?` },
        ...(s.standIn ? [{ property: 'og:image', content: s.standIn }] : []),
      ],
    }
  },
  component: StreetPage,
})

function Cover({ s }: { s: Street }) {
  const [side, setSide] = useState<'now' | 'old'>('now')
  return (
    <div className="cover">
      <div className="half now" hidden={side !== 'now'}>
        {s.view && EMBED_KEY ? (
          <iframe
            src={streetViewEmbed(s.view, EMBED_KEY)}
            title={`Street View ${titleCase(s.plate)}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          s.standIn && <img src={s.standIn} alt="" />
        )}
        <span className="lab">KINI</span>
        <a className="sv" href={mapsLink(s)} target="_blank" rel="noopener">
          ⟳ Street View
        </a>
        {!(s.view && EMBED_KEY) && <span className="stand">Gambar sementara. Street View langsung akan dipaparkan di sini.</span>}
      </div>
      <div className="half old" hidden={side !== 'old'}>
        {s.old ? <img src={s.old.src} alt={`${titleCase(s.plate)} dahulu`} style={{ filter: 'none' }} /> : s.standIn && <img src={s.standIn} alt="" />}
        <span className="lab">DULU{s.renamed ? ` · sebelum ${s.renamed}` : ''}</span>
        <span className="stand">
          {s.old ? (
            <>
              {`${s.old.credit}${s.old.year ? ' · ' + s.old.year : ''} · `}
              {s.old.href ? (
                <a href={s.old.href} target="_blank" rel="noopener" style={{ color: 'inherit' }}>
                  {s.old.licence}
                </a>
              ) : (
                s.old.licence
              )}
            </>
          ) : (
            'Foto lama belum ada. Ada gambar lama jalan ini? Hantar di bawah.'
          )}
        </span>
      </div>
      <div className="div" />
      {s.oldName && (
        <div className="names">
          <div />
          <div hidden={side !== 'old'}>
            <span className="plate oldplate">
              <span>{s.oldName}</span>
            </span>
          </div>
        </div>
      )}
      <div className="ctabs">
        <button aria-pressed={side === 'now'} onClick={() => setSide('now')}>
          Kini
        </button>
        <button aria-pressed={side === 'old'} onClick={() => setSide('old')}>
          Dulu
        </button>
      </div>
    </div>
  )
}

function StreetPage() {
  const { slug } = Route.useParams()
  const s = streetBySlug(slug)!
  if (s.soon || !s.tokoh)
    return (
      <section className="sinfo">
        <p>
          <Plate name={s.plate} />
        </p>
        <h1>Jalan ini menyusul</h1>
        <p>{s.oldName && <>Dahulu <b>{s.oldName}</b>. </>}Episod dan halaman jalan ini belum dibuka.</p>
        <UploadBox street={s.slug} />
        <p>
          <Link to="/jalan">← Semua jalan</Link>
        </p>
      </section>
    )
  const t = tokoh[s.tokoh]
  const here = photoPosts.filter((p) => p.street === s.slug)
  return (
    <>
      <Cover s={s} />
      <section className="sinfo">
        <h1>{titleCase(s.plate)}</h1>
        <div className="note">
          Kuala Lumpur · {here.length} hantaran · 1 reel
        </div>
        <Link className="named" to="/tokoh/$handle" params={{ handle: t.handle }}>
          <img src={t.avatar} alt="" />
          <div>
            <b>Dinamakan sempena {t.name}</b>
            <small>{s.line}</small>
          </div>
        </Link>
        <RealPhotos street={s.slug} />
        <UploadBox street={s.slug} />
        <div className="sec">
          Di jalan ini <span>Hantaran dan reel</span>
        </div>
        <div className="grid">
          <Link to="/tokoh/$handle" params={{ handle: t.handle }} className="gridlink tall" style={{ backgroundImage: `url(${t.reel.poster})`, gridRow: 'span 2', aspectRatio: 'auto' }} aria-label={`Reel ${t.name}`} />
          {here.map((p) => (
            <Link key={p.id} to="/" hash={p.id} className="gridlink" style={{ backgroundImage: `url(${p.image})` }} aria-label={p.alt} />
          ))}
        </div>
        <div className="sec">Jalan berdekatan</div>
        <div className="chips">
          {s.near.map((n) => {
            const x = streetBySlug(n)
            return x ? <Plate key={n} name={x.plate} to={n} /> : null
          })}
        </div>
      </section>
    </>
  )
}
