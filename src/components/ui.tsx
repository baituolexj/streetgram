import { Link, useNavigate } from '@tanstack/react-router'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { dict, type Lang } from '../lib/i18n'
import { hourInKL } from '../lib/time'

const ZOOM_MS = 420

// "Zoomies": tapping a plate zooms through it into the street page, like the original site.
// A cobalt copy of the plate grows from where it sits to fill the screen, then fades into the page.
export function zoomThrough(el: HTMLElement, go: () => Promise<void> | void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void go()
  const r = el.getBoundingClientRect()
  const ov = el.cloneNode(true) as HTMLElement
  ov.classList.add('zoomies')
  Object.assign(ov.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` })
  document.body.appendChild(ov)
  const sx = innerWidth / r.width
  const sy = innerHeight / r.height
  const dx = innerWidth / 2 - (r.left + r.width / 2)
  const dy = innerHeight / 2 - (r.top + r.height / 2)
  const a = ov.animate(
    [
      { transform: 'translate(0,0) scale(1)', borderRadius: '5px' },
      { transform: `translate(${dx}px,${dy}px) scale(${sx * 1.1},${sy * 1.1})`, borderRadius: '0px' },
    ],
    { duration: ZOOM_MS, easing: 'cubic-bezier(0.7, 0, 0.25, 1)', fill: 'forwards' },
  )
  a.onfinish = async () => {
    await go()
    scrollTo(0, 0)
    ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ZOOM_MS / 2, easing: 'ease-out', fill: 'forwards' }).onfinish = () => ov.remove()
  }
}

export function Plate({ name, to }: { name: string; to?: string }) {
  const navigate = useNavigate()
  const inner = (
    <>
      <i>JALAN</i>
      <span>{name}</span>
    </>
  )
  return to ? (
    <Link
      to="/jalan/$slug"
      params={{ slug: to }}
      className="plate"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        zoomThrough(e.currentTarget, () => navigate({ to: '/jalan/$slug', params: { slug: to } }))
      }}
    >
      {inner}
    </Link>
  ) : (
    <span className="plate">{inner}</span>
  )
}

// KL hour, only after hydration, so server and client HTML match.
export function useKLHour(): number | null {
  const [h, setH] = useState<number | null>(null)
  useEffect(() => {
    setH(hourInKL())
    const t = setInterval(() => setH(hourInKL()), 60_000)
    return () => clearInterval(t)
  }, [])
  return h
}

interface UI {
  openShop: () => void
  follow: Set<string>
  toggleFollow: (k: string) => void
  toast: (msg: string) => void
  lang: Lang
  toggleLang: () => void
  t: (typeof dict)[Lang]
}
const Ctx = createContext<UI | null>(null)
export const useUI = () => useContext(Ctx)!

export function UIProvider({ children, shop }: { children: ReactNode; shop: (open: boolean, close: () => void) => ReactNode }) {
  const [shopOpen, setShop] = useState(false)
  const [follow, setFollow] = useState<Set<string>>(new Set())
  const [lang, setLang] = useState<Lang>('ms')
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sg-follow') || '[]')
      if (Array.isArray(saved)) setFollow(new Set(saved.map(String)))
      const savedLang = localStorage.getItem('sg-lang')
      if (savedLang === 'en' || savedLang === 'ms') setLang(savedLang)
    } catch {
      /* storage blocked */
    }
  }, [])
  const toggleLang = () =>
    setLang((prev) => {
      const next: Lang = prev === 'ms' ? 'en' : 'ms'
      try {
        localStorage.setItem('sg-lang', next)
      } catch {
        /* storage blocked */
      }
      return next
    })
  const toggleFollow = (k: string) =>
    setFollow((prev) => {
      const n = new Set(prev)
      n.has(k) ? n.delete(k) : n.add(k)
      try {
        localStorage.setItem('sg-follow', JSON.stringify([...n]))
      } catch {
        /* storage blocked */
      }
      return n
    })
  const toast = (m: string) => {
    setMsg(m)
    setTimeout(() => setMsg(null), 2400)
  }
  return (
    <Ctx.Provider value={{ openShop: () => setShop(true), follow, toggleFollow, toast, lang, toggleLang, t: dict[lang] }}>
      {children}
      {shop(shopOpen, () => setShop(false))}
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </Ctx.Provider>
  )
}
