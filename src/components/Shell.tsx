import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { upcoming } from '../data/tokoh'
import { useUI } from './ui'
import { useShopLinks } from '../lib/useReels'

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
          <button className="shopbtn" onClick={ui.openShop}>
            🛍 {ui.t.navShop}
          </button>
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
          <button className="shopbtn" onClick={ui.openShop}>
            🛍 <span>{ui.t.navShop}</span>
          </button>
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
                <small>Komik Yap Ah Loy · BM / 中文</small>
              </div>
              <button className="mini" onClick={ui.openShop}>
                {ui.t.view}
              </button>
            </div>
            <div className="row">
              <div>
                <b>Jalan Siapa? · 12 kad KL</b>
                <small>Kad kuiz cetak</small>
              </div>
              <button className="mini" onClick={ui.openShop}>
                {ui.t.view}
              </button>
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
        <a
          href="#kedai"
          onClick={(e) => {
            e.preventDefault()
            ui.openShop()
          }}
        >
          <span className="ico">🛍</span>
          {ui.t.navShop}
        </a>
      </nav>
    </>
  )
}

// Gumroad links: /admin → Terbit first, then build-time env, then the published comic.
const GUMROAD_COMIC = (import.meta.env.VITE_GUMROAD_COMIC_URL as string | undefined) || 'https://baituolexj.gumroad.com/l/zgsgqn'
const GUMROAD_CARDS = import.meta.env.VITE_GUMROAD_CARDS_URL as string | undefined

export function ShopSheet({ open, close }: { open: boolean; close: () => void }) {
  const shop = useShopLinks()
  if (!open) return null
  const items = [
    { t: 'ADA KERJA TAK?', name: 'Ada Kerja Tak?', d: 'Komik 10 muka surat tentang Yap Ah Loy. Edisi BM dan 中文.', price: 'RM 7.99', href: shop.comic || GUMROAD_COMIC },
    { t: 'JALAN SIAPA?', name: 'Jalan Siapa? · Set 12 kad KL', d: 'Kad kuiz cetak untuk keluarga dan kelas.', price: 'RM 15', href: shop.cards || GUMROAD_CARDS, cards: true },
  ]
  return (
    <div className="ov" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Kedai">
        <button className="closeb" onClick={close} aria-label="Tutup">
          ×
        </button>
        <h2>Kedai Jalan Malaysia</h2>
        <p className="note">Dibeli melalui Gumroad.</p>
        {items.map((i) => (
          <div className="item" key={i.name}>
            <span className={'th' + (i.cards ? ' cards' : '')}>{i.t}</span>
            <div>
              <b>{i.name}</b>
              <small>{i.d}</small>
            </div>
            {i.href ? (
              <a className="mini" href={i.href} target="_blank" rel="noopener">
                {i.price} · Beli
              </a>
            ) : (
              <span className="price">{i.price}</span>
            )}
          </div>
        ))}
        <div className="item">
          <span className="th" style={{ background: 'var(--line)', color: 'var(--mute)' }}>
            MENYUSUL
          </span>
          <div>
            <b>Lawatan jalan kaki KL</b>
            <small>Peta dan laluan. Akan datang.</small>
          </div>
          <span className="price">—</span>
        </div>
      </div>
    </div>
  )
}
