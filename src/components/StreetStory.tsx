import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import {
  RiBookmarkFill, RiBookmarkLine, RiChat3Line, RiCloseLine, RiHeartFill, RiHeartLine,
  RiMapPin2Line, RiMoreLine, RiSendPlaneLine,
} from 'react-icons/ri'
import { mapsLink, streetBySlug } from '../data/streets'
import { data } from '../data/episodes'
import { tokoh } from '../data/tokoh'
import { useUI } from './ui'

const person = tokoh.ramlee
const history = data.episodes.find(e => e.id === person.id)!.sources.find(s => s.site === 'biblioasia.nlb.gov.sg')!
const street = streetBySlug(person.street)!
const cities = ['Ipoh', 'Seremban', 'Melaka']

export function StreetCarousel() {
  const ms = useUI().lang === 'ms'
  const [past, setPast] = useState(false)
  const start = useRef<number | null>(null)
  return (
    <div className="sg-photo" role="group" aria-label={ms ? 'Jalan P. Ramlee dulu dan kini' : 'Jalan P. Ramlee then and now'}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest('button,a')) return
        start.current = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerCancel={() => { start.current = null }}
      onPointerUp={e => {
        if (start.current === null || !e.isPrimary) return
        const dx = e.clientX - start.current
        if (Math.abs(dx) > 45) setPast(dx < 0)
        start.current = null
      }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          setPast(e.key === 'ArrowRight')
        }
      }}>
      {past ? (
        <div className="sg-archive">
          <img src={person.avatar} alt="P. Ramlee" draggable={false} />
          <small>{ms ? 'Catatan arkib' : 'Archive note'}</small>
          <strong>Jalan Parry</strong>
          <p>{ms ? 'Jalan ini dinamakan semula sempena seniman P. Ramlee.' : 'The street was renamed in honour of performer P. Ramlee.'}</p>
          <div><a href={history.href} target="_blank" rel="noopener">BiblioAsia ↗</a> · <a href="/img/CREDITS.txt" target="_blank" rel="noopener">Dunia Film, 1954 ↗</a></div>
        </div>
      ) : (
        <>
          <img draggable={false} src="/img/ramlee-sign.jpg" alt={ms ? 'Papan tanda Jalan P. Ramlee di Kuala Lumpur, 2008' : 'Jalan P. Ramlee street sign in Kuala Lumpur, 2008'} />
          <a className="sg-credit" href="https://commons.wikimedia.org/wiki/File:Jl_P.Ramlee.jpg" target="_blank" rel="noopener">{ms ? 'Foto' : 'Photo'} · 2008</a>
        </>
      )}
      <span className="sg-count" aria-live="polite">{past ? '2/2' : '1/2'}</span>
      <div className="sg-switch">
        <button aria-pressed={past} onClick={() => setPast(true)}>{ms ? 'Dulu' : 'Then'}</button>
        <button aria-pressed={!past} onClick={() => setPast(false)}>{ms ? 'Kini' : 'Now'}</button>
      </div>
      <span className="sg-dots" aria-hidden><i className={past ? '' : 'on'} /><i className={past ? 'on' : ''} /></span>
    </div>
  )
}

export function StreetStory() {
  const { lang, toast } = useUI()
  const ms = lang === 'ms'
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const more = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    try { setSaved(localStorage.getItem('sg-ramlee') === '1') } catch { /* unavailable */ }
  }, [])
  function save() {
    try {
      localStorage.setItem('sg-ramlee', saved ? '0' : '1')
      setSaved(!saved)
      if (!saved) toast(ms ? 'Disimpan dalam Menu' : 'Saved in Menu')
    } catch { toast(ms ? 'Storan tidak tersedia' : 'Storage unavailable') }
  }
  async function share() {
    const url = location.origin + '/jalan/' + street.slug
    try {
      if (navigator.share) await navigator.share({ title: 'Jalan P. Ramlee', url })
      else {
        await navigator.clipboard.writeText(url)
        toast(ms ? 'Pautan disalin' : 'Link copied')
      }
    } catch (e) { if (!(e instanceof Error && e.name === 'AbortError')) toast(url) }
  }
  return (
    <article className="sg-story">
      <div className="sg-cities">
        <Link to="/tokoh/$profile" params={{ profile: person.uuid }}><img src={person.avatar} alt="" />P. Ramlee</Link>
        {cities.map(city => <Link key={city} to="/jalan" search={{ city }}><img src={'/img/' + city.toLowerCase() + '.jpg'} alt="" />{city}</Link>)}
      </div>
      <div className="sg-byline">
        <Link to="/jalan/$slug" params={{ slug: street.slug }}>
          <img src="/img/ramlee-sign.jpg" alt="" />
          <span><strong>Jalan P. Ramlee</strong><RiMapPin2Line /> Kuala Lumpur</span>
        </Link>
        <button aria-label={ms ? 'Pilihan cerita' : 'Story options'} onClick={() => more.current?.showModal()}><RiMoreLine /></button>
      </div>
      <dialog className="sg-dialog" ref={more} aria-label="Jalan P. Ramlee">
        <div className="sg-row"><b>Jalan P. Ramlee</b><button aria-label={ms ? 'Tutup' : 'Close'} onClick={() => more.current?.close()}><RiCloseLine /></button></div>
        <Link to="/jalan" search={{ street: street.slug }}>{ms ? 'Lihat di peta' : 'Show on map'}</Link>
        <Link to="/reels">Reel · P. Ramlee</Link>
        <a href={mapsLink(street)} target="_blank" rel="noopener">Street View ↗</a>
        <a href="/img/CREDITS.txt" target="_blank" rel="noopener">{ms ? 'Kredit foto' : 'Photo credits'} ↗</a>
      </dialog>
      <StreetCarousel />
      <div className="sg-actions">
        <button aria-label={ms ? 'Suka' : 'Like'} aria-pressed={liked} onClick={() => setLiked(!liked)}>{liked ? <RiHeartFill /> : <RiHeartLine />}</button>
        <Link to="/p/$id" params={{ id: 'ramlee-jalan' }} aria-label={ms ? 'Baca komen fiksyen' : 'Read fictional comments'}><RiChat3Line /></Link>
        <button aria-label={ms ? 'Kongsi' : 'Share'} onClick={share}><RiSendPlaneLine /></button>
        <button aria-label={ms ? 'Simpan' : 'Save'} aria-pressed={saved} onClick={save}>{saved ? <RiBookmarkFill /> : <RiBookmarkLine />}</button>
      </div>
      <p>{ms ? 'Dulu, namanya ' : 'It used to be called '}<b>Jalan Parry.</b></p>
    </article>
  )
}
