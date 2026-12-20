import { Link } from '@tanstack/react-router'
import { useRef, useState, type ReactNode } from 'react'
import {
  RiCloseLine, RiHome5Fill, RiHome5Line, RiMapPin2Fill, RiMapPin2Line,
  RiMenuLine, RiMovieFill, RiMovieLine, RiSearchLine,
} from 'react-icons/ri'
import { streetName, streets } from '../data/streets'
import { tokoh } from '../data/tokoh'
import { useUI } from './ui'

const nav = [
  { to: '/', label: 'Feed', icon: RiHome5Line, active: RiHome5Fill },
  { to: '/jalan', label: 'Peta', icon: RiMapPin2Line, active: RiMapPin2Fill },
  { to: '/reels', label: 'Reels', icon: RiMovieLine, active: RiMovieFill },
] as const

export function Shell({ children }: { children: ReactNode }) {
  const ui = useUI()
  const ms = ui.lang === 'ms'
  const menu = useRef<HTMLDialogElement>(null)
  const search = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState(false)
  const matches = streets.filter(s => [
    streetName(s), s.oldName, s.city ?? 'Kuala Lumpur', s.tokoh && tokoh[s.tokoh].name,
  ].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  function openMenu() {
    try { setSaved(localStorage.getItem('sg-ramlee') === '1') } catch { /* unavailable */ }
    menu.current?.showModal()
  }
  return (
    <div className="sg">
      <a className="skip" href="#view">{ui.t.skip}</a>
      <header className="sg-bar">
        <Link to="/">Streetgram</Link>
        <button aria-label={ms ? 'Cari' : 'Search'} onClick={() => search.current?.showModal()}><RiSearchLine /></button>
        <button aria-label="Menu" onClick={openMenu}><RiMenuLine /></button>
      </header>
      <dialog ref={search} className="sg-dialog" aria-label={ms ? 'Cari' : 'Search'}>
        <div className="sg-row">
          <input type="search" aria-label={ms ? 'Cari' : 'Search'} placeholder={ms ? 'Jalan, bandar atau tokoh' : 'Street, city or person'}
            value={query} onChange={e => setQuery(e.target.value)} />
          <button aria-label={ms ? 'Tutup' : 'Close'} onClick={() => search.current?.close()}><RiCloseLine /></button>
        </div>
        {matches.length === 0 && <p>{ms ? 'Tiada hasil.' : 'No results.'}</p>}
        {matches.map(s => (
          <div className="sg-entry" key={s.slug}>
            <Link to="/jalan/$slug" params={{ slug: s.slug }} onClick={() => search.current?.close()}>
              {streetName(s)} <small>· {s.city ?? 'Kuala Lumpur'}</small>
            </Link>
            {s.tokoh && <Link to="/tokoh/$profile" params={{ profile: tokoh[s.tokoh].uuid }} onClick={() => search.current?.close()}>
              @{tokoh[s.tokoh].handle}
            </Link>}
          </div>
        ))}
      </dialog>
      <dialog ref={menu} className="sg-dialog" aria-label="Menu">
        <div className="sg-row"><b>Streetgram × Jalan Malaysia</b>
          <button aria-label={ms ? 'Tutup' : 'Close'} onClick={() => menu.current?.close()}><RiCloseLine /></button>
        </div>
        {saved && <Link to="/jalan/$slug" params={{ slug: tokoh.ramlee.street }} onClick={() => menu.current?.close()}>
          {ms ? 'Disimpan' : 'Saved'} · Jalan P. Ramlee
        </Link>}
        <Link to="/reels" hash="galeri" onClick={() => menu.current?.close()}>{ms ? 'Semua Reels' : 'All Reels'}</Link>
        <Link to="/kedai" onClick={() => menu.current?.close()}>{ui.t.navShop}</Link>
        <button onClick={ui.toggleLang}>{ui.t.langLabel}</button>
        <a href="/img/CREDITS.txt" target="_blank" rel="noopener">{ms ? 'Kredit foto' : 'Photo credits'} ↗</a>
        <p className="note">{ui.t.disclaimer}</p>
      </dialog>
      <main id="view" tabIndex={-1}>{children}</main>
      <nav className="sg-nav" aria-label={ms ? 'Utama' : 'Main'}>
        {nav.map(n => (
          <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === '/', includeSearch: false }}>
            {({ isActive }) => <>{isActive ? <n.active /> : <n.icon />}{n.label === 'Peta' && !ms ? 'Map' : n.label}</>}
          </Link>
        ))}
      </nav>
    </div>
  )
}
