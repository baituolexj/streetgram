import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { upcoming } from '../data/tokoh'
import { useUI } from './ui'

const nav = [
  { to: '/', label: 'Utama', ico: '⌂' },
  { to: '/jalan', label: 'Jalan', ico: '⚑' },
  { to: '/reels', label: 'Reels', ico: '▶' },
] as const

export function Shell({ children }: { children: ReactNode }) {
  const ui = useUI()
  return (
    <>
      <a className="skip" href="#view">
        Langkau ke kandungan
      </a>
      <header className="top">
        <Link className="brand" to="/">
          <img src="/img/mark.png" alt="Jalan Malaysia" />
          <b>Jalan Siapa?</b>
        </Link>
        <button className="shopbtn" onClick={ui.openShop}>
          🛍 Kedai
        </button>
      </header>
      <div className="shell">
        <nav className="rail" aria-label="Utama">
          <Link className="brand" to="/">
            <img src="/img/mark.png" alt="Jalan Malaysia" />
            <b>Jalan Siapa?</b>
          </Link>
          {nav.map((n) => (
            <Link key={n.to} className="nav" to={n.to} activeOptions={{ exact: n.to === '/' }} activeProps={{ 'aria-current': 'page' }}>
              <span className="ico">{n.ico}</span>
              <span className="lbl">{n.label}</span>
            </Link>
          ))}
          <button className="shopbtn" onClick={ui.openShop}>
            🛍 <span>Kedai</span>
          </button>
          <p className="note lbl" style={{ marginTop: 'auto' }}>
            Kisah dan filem tidak ditaja. Semua profil ialah akaun fiksyen.
          </p>
        </nav>
        <main id="view" tabIndex={-1}>
          {children}
        </main>
        <aside className="aside">
          <div className="box">
            <h3>Cadangan untuk diikuti</h3>
            {upcoming.map((n) => {
              const on = ui.follow.has(n)
              return (
                <div className="row" key={n}>
                  <span className="ph0">?</span>
                  <div>
                    <b>{n}</b>
                    <small>Episod menyusul</small>
                  </div>
                  <button className="mini" aria-pressed={on} onClick={() => ui.toggleFollow(n)}>
                    {on ? '✓ Diberitahu' : 'Beritahu saya'}
                  </button>
                </div>
              )
            })}
          </div>
          <div className="box">
            <h3>Dari Kedai</h3>
            <div className="row">
              <div>
                <b>Ada Kerja Tak?</b>
                <small>Komik Yap Ah Loy · BM / 中文</small>
              </div>
              <button className="mini" onClick={ui.openShop}>
                Lihat
              </button>
            </div>
            <div className="row">
              <div>
                <b>Jalan Siapa? · 12 kad KL</b>
                <small>Kad kuiz cetak</small>
              </div>
              <button className="mini" onClick={ui.openShop}>
                Lihat
              </button>
            </div>
          </div>
        </aside>
      </div>
      <nav className="tabbar" aria-label="Utama">
        {nav.map((n) => (
          <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === '/' }} activeProps={{ 'aria-current': 'page' }}>
            <span className="ico">{n.ico}</span>
            {n.label}
          </Link>
        ))}
        <a
          href="#kedai"
          onClick={(e) => {
            e.preventDefault()
            ui.openShop()
          }}
        >
          <span className="ico">🛍</span>Kedai
        </a>
      </nav>
    </>
  )
}

// Gumroad links come from env so they can change without a code edit.
const GUMROAD_COMIC = import.meta.env.VITE_GUMROAD_COMIC_URL as string | undefined
const GUMROAD_CARDS = import.meta.env.VITE_GUMROAD_CARDS_URL as string | undefined

export function ShopSheet({ open, close }: { open: boolean; close: () => void }) {
  if (!open) return null
  const items = [
    { t: 'ADA KERJA TAK?', name: 'Ada Kerja Tak?', d: 'Komik 10 muka surat tentang Yap Ah Loy. Edisi BM dan 中文.', price: 'RM —', href: GUMROAD_COMIC },
    { t: 'JALAN SIAPA?', name: 'Jalan Siapa? · Set 12 kad KL', d: 'Kad kuiz cetak untuk keluarga dan kelas.', price: 'RM 15', href: GUMROAD_CARDS, cards: true },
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
