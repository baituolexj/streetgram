import { collection } from '../data/collection'
import { StreetStory } from './SatireReel'
import { storiesOnStreet } from '../data/satire'
import { Link } from '@tanstack/react-router'
import { Fragment, useRef, useState } from 'react'
import { RiCompass3Line, RiArrowRightSLine, RiArrowRightUpLine, RiCameraLine, RiHistoryLine, RiImageLine, RiMapPinLine } from 'react-icons/ri'
import { Plate, useUI } from './ui'
import { ComicLink } from './ComicLink'
import { ReelPoster } from './ReelPoster'
import { RealPhotos } from './RealPhotos'
import { UploadBox } from './UploadBox'
import { data } from '../data/episodes'
import { faq } from '../data/faq'
import { quizzes } from '../data/quiz'
import { coverPhoto, streetStories, locationLink, mapsLink, streetBySlug, streetViewEmbed, streetName, type Street } from '../data/streets'
import { photoPosts, tokoh } from '../data/tokoh'
import { publishedComic } from '../data/products'

// Public Maps Embed API key. Restrict it to your domains in Google Cloud.
const EMBED_KEY = import.meta.env.VITE_GMAPS_EMBED_KEY as string | undefined

function Cover({ s }: { s: Street }) {
  const { lang } = useUI()
  const ms = lang === 'ms'
  const [side, setSide] = useState<'now' | 'old' | 'pano'>('now')
  const touch = useRef<{ x: number; y: number } | null>(null)
  const story = streetStories[s.tokoh!]
  const old = side === 'old'
  const camera = s.view && EMBED_KEY ? streetViewEmbed(s.view, EMBED_KEY) : null
  return (
    <>
      <div className="street-heading">
        <Link to={ms ? '/jalan' : '/en/jalan'} search={{ street: s.slug }}>
          <RiMapPinLine aria-hidden />{s.city ?? 'Kuala Lumpur'}<RiArrowRightSLine aria-hidden />
        </Link>
        <div className="street-switch" role="group" aria-label={ms ? 'Zaman' : 'Period'}
          onKeyDown={e => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            const next = e.key === 'ArrowRight'
            setSide(next ? 'old' : 'now')
            e.currentTarget.querySelectorAll('button')[Number(next)].focus()
          }}>
          <button aria-pressed={!old} onClick={() => setSide('now')}>{ms ? 'Kini' : 'Now'}</button>
          <button aria-pressed={old} onClick={() => setSide('old')}>{ms ? 'Dulu' : 'Then'}</button>
        </div>
      </div>
      <h1>{streetName(s)}</h1>
      <div className="street-scene" aria-live="polite"
        onTouchStart={e => {
          const t = e.touches[0]
          touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
        }}
        onTouchCancel={() => { touch.current = null }}
        onTouchEnd={e => {
          const start = touch.current
          touch.current = null
          if (!start || side === 'pano') return
          const dx = e.changedTouches[0].clientX - start.x
          const dy = e.changedTouches[0].clientY - start.y
          if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) setSide(dx < 0 ? 'old' : 'now')
        }}>
        {/* Always in the HTML, so search engines and readers without JavaScript get the history and its photo. */}
          <div className="street-history" hidden={!old}>
            {s.old && (
              <figure>
                <img src={s.old.src} alt={`${s.old.caption[lang]}, ${s.old.year}`} loading="lazy" />
                <figcaption>
                  <b>{ms ? s.old.year.replace('c. ', 'Sekitar ') : s.old.year}</b> · {s.old.caption[lang]}
                  <div className="street-credit">
                    <a href={s.old.href} target="_blank" rel="noopener">{s.old.credit} <RiArrowRightUpLine aria-hidden /></a>
                    <a href={s.old.licenceUrl} target="_blank" rel="noopener">{s.old.licence}</a>
                    <a href="/img/CREDITS.txt" target="_blank" rel="noopener">{ms ? 'Kredit penuh' : 'Full credits'}</a>
                  </div>
                </figcaption>
              </figure>
            )}
            <div>
              <small><RiHistoryLine aria-hidden />{s.oldName ? (ms ? 'Nama dahulu' : 'Former name') : (ms ? 'Catatan sejarah' : 'History')}</small>
              <h2>{story.title}</h2>
              <p>{story.note[lang]}</p>
              <a href={story.source.href} target="_blank" rel="noopener">{ms ? 'Sumber' : 'Source'} · {story.source.site} <RiArrowRightUpLine aria-hidden /></a>
            </div>
          </div>
        {!old && (
          <>
            {side === 'pano' && camera ? (
              <iframe title={`Street View · ${streetName(s)}`} src={camera}
                referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
            ) : (
              <figure>
                <img src={coverPhoto(story)} alt={story.caption[lang]} fetchPriority="high" />
                <figcaption><a href="/img/CREDITS.txt" target="_blank" rel="noopener"><RiCameraLine aria-hidden />{story.caption[lang]}</a></figcaption>
              </figure>
            )}
            <div className="street-tools">
              {camera ? <button className="panorama" aria-pressed={side === 'pano'}
                onClick={() => setSide(side === 'pano' ? 'now' : 'pano')}>
                {side === 'pano' ? <><RiImageLine aria-hidden />{ms ? 'Lihat foto' : 'Show photo'}</> : <><RiCompass3Line aria-hidden />Street View</>}
              </button> : (
                <a className="panorama" href={mapsLink(s)} target="_blank" rel="noopener">
                  Street View <RiArrowRightUpLine aria-hidden />
                </a>
              )}
              <a href={locationLink(s)} target="_blank" rel="noopener">Google Maps <RiArrowRightUpLine aria-hidden /></a>
            </div>
          </>
        )}
      </div>
    </>
  )
}

const day = (iso: string, lang: 'ms' | 'en') =>
  new Date(iso).toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' })

export function StreetPage({ slug }: { slug: string }) {
  const { lang } = useUI()
  const ms = lang === 'ms'
  const s = streetBySlug(slug)!
  if (s.soon || !s.tokoh)
    return (
      <section className="sinfo">
        <p>
          <Plate name={s.plate} kind={s.kind} />
        </p>
        <h1>{ms ? 'Jalan ini menyusul' : `${streetName(s)} is coming soon`}</h1>
        <p>{s.oldName && <>{ms ? 'Dahulu' : 'Formerly'} <b>{s.oldName}</b>. </>}{ms ? 'Episod dan halaman jalan ini belum dibuka.' : 'This street’s episode and page are not open yet.'}</p>
        <UploadBox street={s.slug} />
        <p>
          <Link to={ms ? '/jalan' : '/en/jalan'}>← {ms ? 'Semua jalan' : 'All streets'}</Link>
        </p>
      </section>
    )
  const t = tokoh[s.tokoh]
  const episode = data.episodes.find(e => e.id === t.id)!
  const { contribution, published, updated } = episode
  const today = storiesOnStreet(s.slug)
  const here = photoPosts.filter((p) => p.street === s.slug)
  return (
    <article className="street-page" key={s.slug}>
      <Cover s={s} />
      {collection.some(entry => entry.slug === slug) && <Link className="collection-back" to={ms ? '/dulu-kini' : '/en/dulu-kini'}>← KL Dulu &amp; Kini</Link>}
      <Link id="jalan-dulu" className="street-person" to="/tokoh/$profile" params={{ profile: t.uuid }}>
        <img src={t.avatar} alt="" />
        <div>
          <small>{ms ? 'Dinamakan sempena' : 'Named after'}</small>
          <b>{t.name}</b>
          <span>{s.line![lang]}</span>
        </div>
        <RiArrowRightSLine aria-hidden />
      </Link>
      {today.length > 0 && (
        <section className="satire-series street-today" aria-labelledby="kisah-hari-ini">
          <h2 id="kisah-hari-ini">{ms ? 'Kisah Hari Ini' : 'Today’s story'}</h2>
          {today.map(reel => <StreetStory key={reel.id} reel={reel} onStreet />)}
        </section>
      )}
      <section className="street-about">
        <h2>{ms ? `Siapa ${t.name}?` : `Who was ${t.name}?`}</h2>
        <p>{ms ? `${streetName(s)} dinamakan sempena ${t.name}. ${s.line!.ms}` : `${streetName(s)} is named after ${t.name}. ${s.line!.en}`}</p>
        <h3>{ms ? 'Sumbangan' : 'Contribution'}</h3>
        <p>{contribution.body[lang]}</p>
        <p>{contribution.also[lang]}</p>
        <h3>{ms ? 'Garis masa' : 'Timeline'}</h3>
        <ol>
          {episode.timeline.map((e, i) => <li key={i}><b>{e.year}</b>{e[lang]}</li>)}
        </ol>
        <h3>{ms ? 'Soalan lazim' : 'Common questions'}</h3>
        <dl>
          {faq[t.id].map(({ q, a }) => <Fragment key={q.ms}><dt>{q[lang]}</dt><dd>{a[lang]}</dd></Fragment>)}
        </dl>
        {quizzes[t.id] && (
          <Link to="/tokoh/$profile" params={{ profile: t.uuid }} hash="kuiz">
            {ms ? `Kuiz: sejauh mana anda kenal ${t.name}?` : `Quiz: how well do you know ${t.name}?`} <RiArrowRightSLine aria-hidden />
          </Link>
        )}
        <p>
          {ms ? 'Sumber' : 'Sources'}:{' '}
          {episode.sources.map((src, i) => (
            <Fragment key={src.href}>{i > 0 && ' · '}<a href={src.href} target="_blank" rel="noopener">{src.label[lang]}</a></Fragment>
          ))}
        </p>
        <p>
          {ms ? 'Diterbitkan' : 'Published'} <time dateTime={published}>{day(published, lang)}</time>
          {updated && <> · {ms ? 'Dikemas kini' : 'Updated'} <time dateTime={updated}>{day(updated, lang)}</time></>}
          {' · '}<Link to={ms ? '/tentang' : '/en/tentang'}>{ms ? 'Cara kami menulis' : 'How we write'}</Link>
        </p>
        {t.reel.youtube && (
          <a href={t.reel.youtube} target="_blank" rel="noopener">
            {ms ? `Tonton kisah ${t.name} di YouTube Shorts` : `Watch ${t.name}'s story on YouTube Shorts`} <RiArrowRightUpLine aria-hidden />
          </a>
        )}
        {publishedComic(t.handle) && <p><ComicLink person={t} /></p>}
      </section>
      <div className="street-posts">
        <h2>{ms ? 'Di jalan ini' : 'On this street'}</h2>
        <details>
          <summary><RiCameraLine aria-hidden />{ms ? 'Kongsi foto' : 'Share photo'}</summary>
          <UploadBox street={s.slug} />
        </details>
        <div className={here.length ? 'grid' : 'grid street-episode'}>
          <ReelPoster person={t} layout="grid" />
          {!here.length && <div>
            <h3>{contribution.title[lang]}</h3>
          </div>}
          {here.map(p => (
            <Link key={p.id} to="/p/$id" params={{ id: p.id }} className="gridlink" style={{ backgroundImage: `url(${p.image})` }} aria-label={p.alt} />
          ))}
        </div>
        <RealPhotos street={s.slug} />
        {s.near.length > 0 && <>
          <h2>{ms ? 'Jalan berdekatan' : 'Nearby streets'}</h2>
          <div className="chips">
            {s.near.map(n => {
              const x = streetBySlug(n)
              return x ? <Plate key={n} name={x.plate} kind={x.kind} to={n} /> : null
            })}
          </div>
        </>}
      </div>
    </article>
  )
}
