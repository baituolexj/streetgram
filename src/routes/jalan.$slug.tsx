import { Tanya } from '../components/Tanya'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import { StreetCarousel } from '../components/StreetStory'
import { RiMovieLine } from 'react-icons/ri'
import { Plate, useUI } from '../components/ui'
import { ReelPoster } from '../components/ReelPoster'
import { RealPhotos } from '../components/RealPhotos'
import { UploadBox } from '../components/UploadBox'
import { mapsLink, streetBySlug, streetViewEmbed, streetName, type Street } from '../data/streets'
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
    const name = streetName(s)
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
            title={`Street View ${streetName(s)}`}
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
        {s.old ? <img src={s.old.src} alt={`${streetName(s)} dahulu`} style={{ filter: 'none' }} /> : s.standIn && <img src={s.standIn} alt="" />}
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
  const ms = useUI().lang === 'ms'
  const { slug } = Route.useParams()
  const s = streetBySlug(slug)!
  if (s.soon || !s.tokoh)
    return (
      <section className="sinfo">
        <p>
          <Plate name={s.plate} kind={s.kind} />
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
      {t.id === 'ramlee' ? (
        <>
          <StreetCarousel />
          <div className="sg-street-links">
            <Link to="/reels"><RiMovieLine />{ms ? 'Tonton Reel' : 'Watch Reel'} · P. Ramlee</Link>
            <a href={mapsLink(s)} target="_blank" rel="noopener">Street View ↗</a>
          </div>
          <Tanya />
        </>
      ) : <Cover s={s} />}
      <section className="sinfo">
        <h1>{streetName(s)}</h1>
        <div className="note">
          {s.city ?? 'Kuala Lumpur'} · {here.length} hantaran · 1 reel
        </div>
        <Link className="named" to="/tokoh/$profile" params={{ profile: t.uuid }}>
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
          <ReelPoster person={t} layout="grid" />
          {here.map((p) => (
            <Link key={p.id} to="/p/$id" params={{ id: p.id }} className="gridlink" style={{ backgroundImage: `url(${p.image})` }} aria-label={p.alt} />
          ))}
        </div>
        <div className="sec">Jalan berdekatan</div>
        <div className="chips">
          {s.near.map((n) => {
            const x = streetBySlug(n)
            return x ? <Plate key={n} name={x.plate} kind={x.kind} to={n} /> : null
          })}
        </div>
      </section>
    </>
  )
}
