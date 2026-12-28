import { RiPlayFill, RiArrowRightLine } from 'react-icons/ri'
import { Link } from '@tanstack/react-router'
import { useLayoutEffect, useRef, useState } from 'react'
import { satireReels, satireBadge, satireDisclosure, type SatireReel } from '../data/satire'
import { streetBySlug, streetName } from '../data/streets'
import { useUI } from './ui'

function SatirePlace({ reel }: { reel: SatireReel }) {
  const { lang } = useUI()
  const street = reel.inspiredByStreet && streetBySlug(reel.inspiredByStreet)
  return street ? (
    <Link to={lang === 'ms' ? '/jalan/$slug' : '/en/jalan/$slug'} params={{ slug: street.slug }}>
      {lang === 'ms' ? 'Inspirasi:' : 'Inspired by:'} {streetName(street)}
    </Link>
  ) : (
    <Link to={lang === 'ms' ? '/jalan' : '/en/jalan'} search={{ city: reel.city }}>
      {lang === 'ms' ? 'Terokai' : 'Explore'} {reel.city}
    </Link>
  )
}

function SatireReelPoster({ reel, layout }: { reel: SatireReel; layout: 'feed' | 'gallery' }) {
  const { lang, t } = useUI()
  const [open, setOpen] = useState(false)
  return <>
    <button className={`reel-poster satire-poster ${layout === 'feed' ? 'media' : 'rc'}`}
      onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={`${t.playReel} — ${reel.title[lang]} · ${satireBadge[lang]}`}>
      <img src={reel.poster} width="480" height="854" alt="" loading="lazy" />
      <span className="play" aria-hidden="true"><span><RiPlayFill size="1.4em" /></span></span>
      <span className="reel-label">{reel.duration}s</span>
    </button>
    {open && <SatireViewer reel={reel} close={() => setOpen(false)} />}
  </>
}

function SatireViewer({ reel, close }: { reel: SatireReel; close: () => void }) {
  const { lang, t } = useUI()
  const dialog = useRef<HTMLDialogElement>(null)
  const [failed, setFailed] = useState(false)
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return (
    <dialog ref={dialog} className="reel-viewer satire-viewer" aria-label={reel.title[lang]} aria-describedby="satire-label"
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="reel-toolbar">
        <strong>{reel.title[lang]}</strong>
        <button aria-label={t.closeReel} onClick={close}>×</button>
      </div>
      {failed ? (
        <div className="reel-error"><p role="alert">{t.reelError}</p><button onClick={() => setFailed(false)}>{t.retryReel}</button></div>
      ) : (
        <video src={`/api/video?file=${encodeURIComponent(reel.file)}`}
          poster={reel.poster} aria-label={reel.title[lang]} controls playsInline autoPlay
          onError={() => setFailed(true)} />
      )}
      <p id="satire-label" className="satire-viewer-label">{satireBadge[lang]}</p>
    </dialog>
  )
}

export function SatireReelCard({ reel }: { reel: SatireReel }) {
  const { lang } = useUI()
  return (
    <article className="post satire-card" id={reel.id}>
      <div className="ph">
        <img src="/img/mark.png" alt="" />
        <div className="who">
          <b>Jalan Hari Ini</b> <span className="satire-chip">{lang === 'ms' ? 'Satira AI' : 'AI satire'}</span>
          <br /><span className="note">{reel.city} · {lang === 'ms' ? 'Suasana rekaan' : 'Fictional setting'}</span>
        </div>
        <Link className="satire-more" to="/reels" search={{ series: 'hari-ini' }}>
          {lang === 'ms' ? 'Lagi' : 'More'} <RiArrowRightLine aria-hidden="true" />
        </Link>
      </div>
      <SatireReelPoster reel={reel} layout="feed" />
      <div className="cap"><b>{reel.title[lang]}</b> {reel.caption[lang]}</div>
      <div className="satire-context"><SatirePlace reel={reel} /></div>
      <p className="satire-disclosure">{satireDisclosure[lang]}</p>
    </article>
  )
}

export function SatireGallery() {
  const { lang, t } = useUI()
  return (
    <section className="satire-series">
      <h2>Malaysia, Boleh… tahan?</h2>
      <p className="satire-disclosure">{satireDisclosure[lang]}</p>
      {!satireReels.length && <p>{t.episodeSoon}</p>}
      {satireReels.map(reel => (
        <article key={reel.id}>
          <SatireReelPoster reel={reel} layout="gallery" />
          <div>
            <span className="satire-chip">{satireBadge[lang]}</span>
            <h3>{reel.title[lang]}</h3>
            <p>{reel.caption[lang]}</p>
            <SatirePlace reel={reel} />
          </div>
        </article>
      ))}
    </section>
  )
}
