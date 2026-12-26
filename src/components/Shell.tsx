import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useUI } from './ui'
import { EpisodeSignup } from './EpisodeSignup'
import { MamakIcon, nav, ShopIcon } from './navigation'

function MamakLink({ rail = false }: { rail?: boolean }) {
  return (
    <a className={rail ? 'nav' : undefined} href="/mamak" aria-label="Mamak Hujan">
      <span className="ico" aria-hidden="true"><MamakIcon /></span>
      <span className={rail ? 'lbl' : undefined}>Mamak</span>
    </a>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const ui = useUI()
  const en = ui.lang === 'en'
  const links = nav.map((n) => ({ ...n, href: en && n.to === '/jalan' ? '/en/jalan' as const : n.to }))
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
          <Link className="shopbtn" aria-label={ui.t.navShop} to="/kedai">
            <ShopIcon aria-hidden /> {ui.t.navShop}
          </Link>
        </div>
      </header>
      <div className="shell">
        <nav className="rail" aria-label="Utama">
          <Link className="brand" to="/">
            <img src="/img/mark.png" alt="Jalan Malaysia" />
            <b>streetgram<i> × Jalan Malaysia</i></b>
          </Link>
          {links.map((n) => (
            <Link key={n.to} className="nav" aria-label={ui.t[n.key]} to={n.href} activeOptions={{ exact: n.to === '/' }} activeProps={{ 'aria-current': 'page' }}>
              <span className="ico"><n.Icon aria-hidden /></span>
              <span className="lbl">{ui.t[n.key]}</span>
            </Link>
          ))}
          <MamakLink rail />
          <Link className="shopbtn" aria-label={ui.t.navShop} to="/kedai">
            <ShopIcon aria-hidden /> <span>{ui.t.navShop}</span>
          </Link>
          <button className="mini lbl" onClick={ui.toggleLang} style={{ alignSelf: 'flex-start', marginTop: 6 }}>
            🌐 {ui.t.langLabel}
          </button>
          <p className="note lbl" style={{ marginTop: 'auto' }}>
            {ui.t.disclaimer}
          </p>
        </nav>
        <div className="page-column">
          <main id="view" tabIndex={-1}>
            {children}
          </main>
          <footer className="episode-footer">
            <EpisodeSignup />
            <Link className="about-link" to={en ? '/en/tentang' : '/tentang'}>{ui.t.navAbout}</Link>
          </footer>
        </div>
      </div>
      <nav className="tabbar" aria-label="Utama">
        {links.map((n) => (
          <Link key={n.to} to={n.href} activeOptions={{ exact: n.to === '/' }} activeProps={{ 'aria-current': 'page' }}>
            <span className="ico"><n.Icon aria-hidden /></span>
            {ui.t[n.key]}
          </Link>
        ))}
        <MamakLink />
        <Link to="/kedai">
          <span className="ico"><ShopIcon aria-hidden /></span>
          {ui.t.navShop}
        </Link>
      </nav>
    </>
  )
}
