import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { createContext, useContext, useEffect, useState, type MouseEventHandler, type ReactNode } from 'react'
import { isTokohId, tokoh } from '../data/tokoh'
import { dict, type Lang } from '../lib/i18n'
import { isEnglishPath, pathIn } from '../lib/locale'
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

/** A street page in the visitor's language. */
export function StreetLink({ slug, ...props }: { slug: string; className?: string; children: ReactNode; onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return <Link {...props} to={useUI().lang === 'en' ? '/en/jalan/$slug' : '/jalan/$slug'} params={{ slug }} />
}

export function Plate({ name, kind = 'Jalan', to }: { name: string; kind?: string; to?: string }) {
  const navigate = useNavigate()
  const { lang } = useUI()
  const inner = (
    <>
      <i>{kind.toUpperCase()}</i>
      <span>{name}</span>
    </>
  )
  return to ? (
    <StreetLink
      slug={to}
      className="plate"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        zoomThrough(e.currentTarget, () => navigate({ to: lang === 'en' ? '/en/jalan/$slug' : '/jalan/$slug', params: { slug: to } }))
      }}
    >
      {inner}
    </StreetLink>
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
  follow: Set<string>
  toggleFollow: (k: string) => void
  toast: (msg: string) => void
  lang: Lang
  toggleLang: () => void
  t: (typeof dict)[Lang]
}
const Ctx = createContext<UI | null>(null)
export const useUI = () => useContext(Ctx)!

export function UIProvider({ children }: { children: ReactNode }) {
  const [follow, setFollow] = useState<Set<string>>(new Set())
  const navigate = useNavigate()
  const path = useLocation({ select: (l) => l.href })
  // Translated pages use their URL's language. Single-URL pages use the saved preference.
  const english = isEnglishPath(path)
  const [choice, setLang] = useState<Lang>(english ? 'en' : 'ms')
  const lang: Lang = english ? 'en' : pathIn('ms', path) ? 'ms' : choice
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sg-follow') || '[]')
      if (Array.isArray(saved)) {
        const keys = saved.map(String).map((key) => isTokohId(key) ? tokoh[key].uuid : key)
        setFollow(new Set(keys))
      }
      const savedLang = localStorage.getItem('sg-lang')
      if (!english && (savedLang === 'en' || savedLang === 'ms')) setLang(savedLang)
    } catch {
      /* storage blocked */
    }
  }, [])
  // Someone who reaches an English page and moves on to a page without one keeps reading English.
  useEffect(() => {
    if (english) setLang('en')
  }, [english])
  const toggleLang = () => {
    const next: Lang = lang === 'ms' ? 'en' : 'ms'
    setLang(next)
    try {
      localStorage.setItem('sg-lang', next)
    } catch {
      /* storage blocked */
    }
    const there = pathIn(next, path)
    if (there && there !== path) void navigate({ href: there, resetScroll: false })
  }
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
    <Ctx.Provider value={{ follow, toggleFollow, toast, lang, toggleLang, t: dict[lang] }}>
      {children}
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </Ctx.Provider>
  )
}
