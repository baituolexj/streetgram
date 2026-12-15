import { useReelLink } from '../lib/useReels'
import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { streetBySlug, titleCase } from '../data/streets'
import { sourceHref, sourceLabel, statusPosts, tokoh, tokohList, upcoming, type PhotoPost, type TokohId } from '../data/tokoh'
import { moodAt } from '../lib/time'
import { useKLHour, useUI } from './ui'

function Place({ p }: { p: PhotoPost }) {
  if (p.street) {
    const s = streetBySlug(p.street)
    return (
      <Link to="/jalan/$slug" params={{ slug: p.street }}>
        📍 {s ? titleCase(s.plate) : p.street}
      </Link>
    )
  }
  return p.place ? <a>📍 {p.place}</a> : null
}

export function PostCard({ p, showWhy }: { p: PhotoPost; showWhy: boolean }) {
  const t = tokoh[p.tokoh]
  const ui = useUI()
  const [liked, setLiked] = useState(false)
  return (
    <article className="post" id={p.id}>
      <div className="ph">
        <img src={t.avatar} alt="" />
        <div className="who">
          <Link to="/tokoh/$handle" params={{ handle: t.handle }} style={{ color: 'inherit', fontSize: 14 }}>
            <b>{t.handle}</b>
          </Link>{' '}
          <span className="fic">{ui.t.fictionBadge}</span>
          <br />
          <Place p={p} />
        </div>
      </div>
      {showWhy && (
        <div className="why">
          <b>✦</b> {p.why}
        </div>
      )}
      <div className="media">
        <img src={p.image} alt={p.alt} loading="lazy" />
        <span className="ai">{ui.t.aiFiction}</span>
      </div>
      <div className="acts">
        <button aria-pressed={liked} aria-label="Suka" onClick={() => setLiked(!liked)}>
          {liked ? '♥' : '♡'}
        </button>
        <button aria-label="Komen">💬</button>
        <button aria-label="Kongsi" onClick={() => share(p)}>
          ↗
        </button>
        <span className="sp" />
        <button aria-label="Simpan">🔖</button>
      </div>
      {p.likedBy && (
        <div className="likes">
          {ui.t.likedBy}
          <b>{tokoh[p.likedBy].handle}</b>
        </div>
      )}
      <div className="cap">
        <b>{t.handle}</b>
        {p.caption}
      </div>
      {p.fact && (
        <div className="fact">
          <b>{ui.t.factHeading}</b>
          {p.fact.text}
          <small className="src">
            {ui.t.sourcePrefix}
            {sourceHref(p.tokoh, p.fact) ? (
              <a href={sourceHref(p.tokoh, p.fact)} target="_blank" rel="noopener">
                {sourceLabel(p.tokoh, p.fact)}
              </a>
            ) : (
              sourceLabel(p.tokoh, p.fact)
            )}
          </small>
        </div>
      )}
      {p.comment && (
        <div className="cmt">
          <b>{tokoh[p.comment.by].handle}</b> {p.comment.text}
        </div>
      )}
    </article>
  )
}

function share(p: PhotoPost) {
  const url = `${location.origin}/#${p.id}`
  if (navigator.share) navigator.share({ title: 'streetgram × Jalan Malaysia', text: p.caption, url }).catch(() => {})
  else navigator.clipboard?.writeText(url).catch(() => {})
}

export function ReelCard({ id }: { id: TokohId }) {
  const t = tokoh[id]
  const s = streetBySlug(t.street)
  const yt = useReelLink(t)
  return (
    <article className="post reel">
      <div className="pin">📌 Disematkan · Reel baharu</div>
      <div className="ph">
        <img src={t.avatar} alt="" />
        <div className="who">
          <b>{t.handle}</b> <span className="fic">FIKSYEN</span>
          <br />
          {s && (
            <Link to="/jalan/$slug" params={{ slug: s.slug }}>
              📍 {titleCase(s.plate)}
            </Link>
          )}
        </div>
      </div>
      <div className="media">
        <img src={t.reel.poster} alt={`Poster filem ${t.name}`} />
        <span className="ai">Dramatisasi · AI</span>
        <div className="play">
          <span>▶</span>
        </div>
        <span className="dur">0:{t.reel.seconds}</span>
      </div>
      <div className="cap">
        <b>{t.handle}</b>Kisah saya dalam {t.reel.seconds} saat.
      </div>
      <div className="buy">
        {yt ? (
          <a href={yt} target="_blank" rel="noopener">
            Tonton di YouTube
          </a>
        ) : (
          <button disabled>Pautan YouTube menyusul</button>
        )}
      </div>
    </article>
  )
}

export function ProductCard() {
  const ui = useUI()
  return (
    <article className="post prod">
      <div className="pin">📌 Disematkan · Produk Jalan Malaysia</div>
      <div className="ph">
        <img src="/img/mark.png" alt="" style={{ borderColor: 'var(--navy)', objectFit: 'contain', background: '#fff' }} />
        <div className="who">
          <b>jalanmalaysia</b>
          <br />
          <a>Kedai</a>
        </div>
      </div>
      <div className="media">
        <div className="book">
          <small>KOMIK · BM</small>
          <b>ADA KERJA TAK?</b>
          <small>Kisah Yap Ah Loy</small>
        </div>
        <div className="book zh">
          <small>漫画 · 中文</small>
          <b>有工作吗？</b>
          <small>叶亚来的故事</small>
        </div>
      </div>
      <div className="cap">
        <b>jalanmalaysia</b>Komik pertama kami. 10 muka surat untuk anak-anak, ibu bapa dan guru.
      </div>
      <div className="buy">
        <button onClick={ui.openShop}>Beli komik</button>
        <button className="alt" onClick={ui.openShop}>
          Lihat Kedai
        </button>
      </div>
    </article>
  )
}

type Slide =
  | { kind: 'status'; t: TokohId; label: string; big: string; fact?: string; ago: string }
  | { kind: 'quiz' }

export function StoryRow() {
  const hour = useKLHour()
  const ui = useUI()
  const [open, setOpen] = useState<Slide[] | null>(null)
  const forTokoh = (id: TokohId): Slide[] => {
    const m = hour === null ? null : moodAt(tokoh[id], hour)
    return [
      ...(m ? [{ kind: 'status' as const, t: id, label: 'Status sekarang · fiksyen', big: m.label, ago: 'sekarang' }] : []),
      ...statusPosts
        .filter((s) => s.tokoh === id)
        .map((s, i) => ({ kind: 'status' as const, t: id, label: `${s.mood} · fiksyen`, big: s.caption, fact: s.fact?.text, ago: `${(i + 1) * 3}j` })),
    ]
  }
  return (
    <>
      <div className="stories">
        {tokohList.map((t) => {
          const m = hour === null ? null : moodAt(t, hour)
          return (
            <button className="st" key={t.id} onClick={() => setOpen(forTokoh(t.id))}>
              <div className="ring">
                <img src={t.avatar} alt="" />
                {m?.active && <span className="on" title="Aktif" />}
              </div>
              {t.handle}
              <small>{m ? m.label : ' '}</small>
            </button>
          )
        })}
        <button className="st" onClick={() => setOpen([{ kind: 'quiz' }])}>
          <div className="ring">
            <span className="q">
              TEKA
              <br />
              JALAN
            </span>
          </div>
          Jalan Siapa?
          <small>kuiz hari ini</small>
        </button>
        {upcoming.slice(0, 2).map((n) => (
          <button
            className="st"
            key={n}
            onClick={() => {
              if (!ui.follow.has(n)) ui.toggleFollow(n)
              ui.toast(`Kami akan beritahu bila episod ${n} keluar.`)
            }}
          >
            <div className="ring soon">
              <span>?</span>
            </div>
            {n}
            <small>menyusul</small>
          </button>
        ))}
      </div>
      {open && open.length > 0 && <StoryViewer slides={open} close={() => setOpen(null)} />}
    </>
  )
}

const QUIZ = { q: 'Jalan ini dahulu dikenali sebagai Jalan Parry. Sekarang namanya?', options: ['Jalan Raja Chulan', 'Jalan P. Ramlee', 'Jalan Tun Perak'], answer: 1 }

function StoryViewer({ slides, close }: { slides: Slide[]; close: () => void }) {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const s = slides[i]!
  const step = (d: number) => {
    const n = i + d
    if (n >= slides.length) close()
    else setI(Math.max(0, n))
  }
  useEffect(() => {
    if (s.kind === 'quiz') return
    const t = setTimeout(() => step(1), 5000)
    return () => clearTimeout(t)
  })
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })
  const bars = (
    <div className="bars">
      {slides.map((_, j) => (
        <i key={j} className={j <= i ? 'on' : ''} />
      ))}
    </div>
  )
  return (
    <div className="ov" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sv9" role="dialog" aria-modal="true" aria-label="Story">
        {bars}
        {s.kind === 'quiz' ? (
          <>
            <div className="sh">
              <img src="/img/mark.png" alt="" style={{ background: '#fff', objectFit: 'contain' }} />
              <b>jalanmalaysia</b> · hari ini
              <button className="x" onClick={close} aria-label="Tutup">
                ×
              </button>
            </div>
            <div className="sbody" style={{ background: 'var(--navy)' }}>
              <span className="lbl2">JALAN SIAPA? · KUIZ HARI INI</span>
              <div className="big">{QUIZ.q}</div>
              <div className="poll">
                {QUIZ.options.map((o, j) => (
                  <button
                    key={o}
                    onClick={() => setPick(j)}
                    className={pick === null ? '' : j === QUIZ.answer ? 'ok' : j === pick ? 'no' : ''}
                  >
                    {o}
                  </button>
                ))}
              </div>
              <span className="lbl2" role="status">
                {pick === null ? '' : pick === QUIZ.answer ? 'Betul! Dinamakan semula pada 1982.' : 'Hampir. Jawapannya Jalan P. Ramlee, dinamakan semula pada 1982.'}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="sh">
              <img src={tokoh[s.t].avatar} alt="" />
              <b>{tokoh[s.t].handle}</b> · {s.ago}
              <button className="x" onClick={close} aria-label="Tutup">
                ×
              </button>
            </div>
            <div className="sbody" style={{ background: '#1f1b16' }}>
              <span className="lbl2">{s.label}</span>
              <div className="big">{s.big}</div>
              {s.fact && (
                <div className="cap2 factcard">
                  <b>SEBENARNYA</b>
                  <br />
                  {s.fact}
                </div>
              )}
            </div>
            <button className="tapL" aria-label="Sebelum" onClick={() => step(-1)} />
            <button className="tapR" aria-label="Seterusnya" onClick={() => step(1)} />
          </>
        )}
      </div>
    </div>
  )
}
