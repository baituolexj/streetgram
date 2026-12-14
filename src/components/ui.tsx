import { Link } from '@tanstack/react-router'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { hourInKL } from '../lib/time'

export function Plate({ name, to }: { name: string; to?: string }) {
  const inner = (
    <>
      <i>JALAN</i>
      <span>{name}</span>
    </>
  )
  return to ? (
    <Link to="/jalan/$slug" params={{ slug: to }} className="plate">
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
}
const Ctx = createContext<UI | null>(null)
export const useUI = () => useContext(Ctx)!

export function UIProvider({ children, shop }: { children: ReactNode; shop: (open: boolean, close: () => void) => ReactNode }) {
  const [shopOpen, setShop] = useState(false)
  const [follow, setFollow] = useState<Set<string>>(new Set())
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sg-follow') || '[]')
      if (Array.isArray(saved)) setFollow(new Set(saved.map(String)))
    } catch {
      /* storage blocked */
    }
  }, [])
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
    <Ctx.Provider value={{ openShop: () => setShop(true), follow, toggleFollow, toast }}>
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
