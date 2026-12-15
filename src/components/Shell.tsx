import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { upcoming } from '../data/tokoh'
import { useUI } from './ui'

const nav = [
  { to: '/', key: 'navHome', ico: '⌂' },
  { to: '/jalan', key: 'navJalan', ico: '⚑' },
  { to: '/reels', key: 'navReels', ico: '▶' },
] as const

export function Shell({ children }: { children: ReactNode }) {
  const ui = useUI()
  return (
    <>
      <a className="skip" href="#view">
        {ui.t.skip}
      </a>
      <header className="top">
        <Link className="brand" to="/">
          <img src="/img/mark.png" alt="Jalan Malaysia" />
          <b>streetgram<i> × Jalan Malaysia</i></b>
        </Link>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button className="mini" onClick={ui.toggleLang} aria-label="Tukar bahasa / Switch language">
            {ui.t.langLabel}
          </button>
          <Link className="shopbtn" to="/kedai">
            🛍 {ui.t.navShop}
          </Link>
        </div>
      </header>
      <div className="shell">
        <nav className="rail" aria-label="Utama">
          <Link className="brand" to="/">
            <img src="/img/mark.png" alt="Jalan Malaysia" />
            <b>streetgram<i> × Jalan Malaysia</i></b>
          </Link>
          {nav.map((n) => (
            <Link key={n.to} className="nav" to={n.to} activeOptions={{ exact: n.to === '/' }} activeProps={{ 'aria-current': 'page' }}>
              <span className="ico">{n.ico}</span>
              <span className="lbl">{ui.t[n.key]}</span>
            </Link>
          ))}
          <Link className="shopbtn" to="/kedai">
            🛍 <span>{ui.t.navShop}</span>
          </Link>
          <button className="mini lbl" onClick={ui.toggleLang} style={{ alignSelf: 'flex-start', marginTop: 6 }}>
            🌐 {ui.t.langLabel}
          </button>
          <p className="note lbl" style={{ marginTop: 'auto' }}>
            {ui.t.disclaimer}
          </p>
        </nav>
        <main id="view" tabIndex={-1}>
          {children}
        </main>
        <aside className="aside">
          <div className="box">
            <h3>{ui.t.suggestedTitle}</h3>
            {upcoming.map((n) => {
              const on = ui.follow.has(n)
              return (
                <div className="row" key={n}>
                  <span className="ph0">?</span>
                  <div>
                    <b>{n}</b>
                    <small>{ui.t.episodeSoon}</small>
                  </div>
                  <button className="mini" aria-pressed={on} onClick={() => ui.toggleFollow(n)}>
                    {on ? ui.t.notified : ui.t.notifyMe}
                  </button>
                </div>
              )
            })}
          </div>
          <div className="box">
            <h3>{ui.t.fromShop}</h3>
            <div className="row">
              <div>
                <b>Ada Kerja Tak?</b>
                <small>{ui.lang === 'ms' ? 'Komik Yap Ah Loy' : 'Yap Ah Loy comic'} · BM / 中文</small>
              </div>
              <Link className="mini" to="/kedai" search={{}}>
                {ui.t.view}
              </Link>
            </div>
            <div className="row">
              <div>
                <b>Jalan Siapa?</b>
                <small>{ui.lang === 'ms' ? '12 kad kuiz KL' : '12 KL quiz cards'}</small>
              </div>
              <Link className="mini" to="/kedai" search={{ product: 'cards' }}>
                {ui.t.view}
              </Link>
            </div>
          </div>
        </aside>
      </div>
      <nav className="tabbar" aria-label="Utama">
        {nav.map((n) => (
          <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === '/' }} activeProps={{ 'aria-current': 'page' }}>
            <span className="ico">{n.ico}</span>
            {ui.t[n.key]}
          </Link>
        ))}
        <Link to="/kedai">
          <span className="ico">🛍</span>
          {ui.t.navShop}
        </Link>
      </nav>
    </>
  )
}
