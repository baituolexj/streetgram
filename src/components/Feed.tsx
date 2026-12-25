import { ReelPoster } from './ReelPoster'
import { useSyncedReels } from '../lib/useReels'
import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { streetBySlug, streetName } from '../data/streets'
import { optionsOf, quizOfTheDay } from '../data/quiz'
import { sourceHref, sourceLabel, tokoh, tokohList, upcoming, type Fact, type TokohId } from '../data/tokoh'
import type { FeedPhoto, FeedStatus } from '../data/feed'
import { ageLabel, moodAt } from '../lib/time'
import { useKLHour, useUI } from './ui'
import { focusSignup } from './EpisodeSignup'

function Place({ p }: { p: { street?: string; place?: string } }) {
  if (p.street) {
    const s = streetBySlug(p.street)
    return (
      <Link to="/jalan/$slug" params={{ slug: p.street }}>
        📍 {s ? streetName(s) : p.street}
      </Link>
    )
  }
  return p.place ? <a>📍 {p.place}</a> : null
}

export function PostCard({ p, showWhy }: { p: FeedPhoto; showWhy: boolean }) {
  const t = tokoh[p.tokoh]
  const ui = useUI()
  const [liked, setLiked] = useState(false)
  return (
    <article className="post" id={p.id}>
      <div className="ph">
        <img src={t.avatar} alt="" />
        <div className="who">
          <Link to="/tokoh/$profile" params={{ profile: t.uuid }} style={{ color: 'inherit', fontSize: 14 }}>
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
        {p.video ? (
          <video src={p.video} aria-label={p.alt} muted loop playsInline controls preload="metadata" />
        ) : (
          <img src={p.image} alt={p.alt} loading="lazy" />
        )}
        <span className="ai">{ui.t.aiFiction}</span>
      </div>
      <div className="acts">
        <button aria-pressed={liked} aria-label="Suka" onClick={() => setLiked(!liked)}>
          {liked ? '♥' : '♡'}
        </button>
        <button aria-label="Kongsi" onClick={() => share(p)}>
          ↗
        </button>
      </div>
      <Likes likedBy={p.likedBy} />
      <div className="cap">
        <b>{t.handle}</b>
        {p.caption}
      </div>
      {p.fact && <FactBox t={p.tokoh} fact={p.fact} />}
      <Comments p={p} />
    </article>
  )
}

function Likes({ likedBy }: { likedBy: TokohId[] }) {
  const ui = useUI()
  if (!likedBy.length) return null
  return (
    <div className="likes">
      {ui.t.likedBy}
      {likedBy.map((id, i) => (
        <span key={id}>
          {i > 0 && ', '}
          <b>{tokoh[id].handle}</b>
        </span>
      ))}
    </div>
  )
}

function Comments({ p }: { p: FeedPhoto | FeedStatus }) {
  const ui = useUI()
  return (
    <>
      {p.comments.map((c) => (
        <div key={c.id} id={c.id} className={c.indented ? 'cmt indented' : 'cmt'}>
          <b>{tokoh[c.by].handle}</b> {c.text}
          {c.npc && <small className="npc">· {ui.t.aiFiction}</small>}
        </div>
      ))}
      <div className="cmt">
        <Link to="/p/$id" params={{ id: p.id }} className="perma">
          {ui.t.viewPost}
        </Link>
      </div>
    </>
  )
}

function FactBox({ t, fact }: { t: TokohId; fact: Fact }) {
  const ui = useUI()
  return (
    <div className="fact">
      <b>{ui.t.factHeading}</b>
      {fact.text}
      <small className="src">
        {ui.t.sourcePrefix}
        {sourceHref(t, fact) ? (
          <a href={sourceHref(t, fact)} target="_blank" rel="noopener">
            {sourceLabel(t, fact)}
          </a>
        ) : (
          sourceLabel(t, fact)
        )}
      </small>
    </div>
  )
}

export function StatusCard({ s, now }: { s: FeedStatus; now: number }) {
  const t = tokoh[s.tokoh]
  const ui = useUI()
  return (
    <article className="post" id={s.id}>
      <div className="ph">
        <img src={t.avatar} alt="" />
        <div className="who">
          <Link to="/tokoh/$profile" params={{ profile: t.uuid }} style={{ color: 'inherit', fontSize: 14 }}>
            <b>{t.handle}</b>
          </Link>{' '}
          <span className="fic">{s.publishAt === undefined ? ui.t.fictionBadge : ui.t.aiFiction}</span>
          {s.publishAt !== undefined && <span className="note"> · {ageLabel(now, s.publishAt)}</span>}
          <br />
          <Place p={s} />
        </div>
      </div>
      <div className="status">
        <span className="m">{s.mood}</span>
        <p>{s.caption}</p>
      </div>
      {s.fact && <FactBox t={s.tokoh} fact={s.fact} />}
      <Likes likedBy={s.likedBy} />
      <Comments p={s} />
    </article>
  )
}

function share(p: FeedPhoto) {
  const url = `${location.origin}/p/${p.id}`
  if (navigator.share) navigator.share({ title: 'streetgram × Jalan Malaysia', text: p.caption, url }).catch(() => {})
  else navigator.clipboard?.writeText(url).catch(() => {})
}

export function ReelCard() {
  const ui = useUI()
  const synced = useSyncedReels()
  const newest = synced && Object.entries(synced).sort((a, b) => b[1].published.localeCompare(a[1].published))[0]
  const t = tokohList.find((person) => person.handle === newest?.[0]) ?? tokohList.at(-1)
  if (!t) return null
  const s = streetBySlug(t.street)
  return (
    <article className="post reel">
      <div className="pin">{ui.t.pinnedReel}</div>
      <div className="ph">
        <img src={t.avatar} alt="" />
        <div className="who">
          <Link to="/tokoh/$profile" params={{ profile: t.uuid }}><b>{t.handle}</b></Link> <span className="fic">{ui.t.fictionBadge}</span>
          <br />
          {s && (
            <Link to="/jalan/$slug" params={{ slug: s.slug }}>
              📍 {streetName(s)}
            </Link>
          )}
        </div>
      </div>
      <ReelPoster person={t} layout="feed" />
    </article>
  )
}

export function ProductCard() {
  const ui = useUI()
  return (
    <article className="post prod">
      <div className="pin">{ui.t.pinnedProd}</div>
      <div className="ph">
        <img src="/img/mark.png" alt="" style={{ borderColor: 'var(--navy)', objectFit: 'contain', background: '#fff' }} />
        <div className="who">
          <b>jalanmalaysia</b>
          <br />
          <Link to="/kedai">{ui.t.navShop}</Link>
        </div>
      </div>
      <Link to="/kedai" className="comic-cover">
        <img src="/img/ada-kerja-tak.png" alt="Ada Kerja Tak? · 有工作吗？" loading="lazy" width="1005" height="565" />
      </Link>
      <div className="cap">
        <b>jalanmalaysia</b>{ui.lang === 'ms' ? 'Komik pertama kami. 10 muka surat untuk anak-anak, ibu bapa dan guru.' : 'Our first comic. 10 pages for children, parents and teachers.'}
      </div>
      <div className="buy">
        <Link to="/kedai">{ui.lang === 'ms' ? 'Lihat komik' : 'Preview comic'} · RM 7.99</Link>
      </div>
    </article>
  )
}

type Slide =
  | { kind: 'status'; t: TokohId; label: string; big: string; fact?: string; ago?: string; id?: string }
  | ({ kind: 'quiz' } & ReturnType<typeof quizOfTheDay>)

export function StoryRow({ active, statuses, now }: { active: TokohId[]; statuses: FeedStatus[]; now: number }) {
  const hour = useKLHour()
  const [open, setOpen] = useState<Slide[] | null>(null)
  const forTokoh = (id: TokohId): Slide[] => {
    const m = hour === null ? null : moodAt(tokoh[id], hour)
    return [
      ...(m ? [{ kind: 'status' as const, t: id, label: 'Status sekarang · fiksyen', big: m.label, ago: 'sekarang' }] : []),
      ...statuses
        .filter((s) => s.tokoh === id)
        .map((s) => ({
          kind: 'status' as const,
          t: id,
          id: s.id,
          label: `${s.mood} · ${s.publishAt === undefined ? '' : 'AI · '}fiksyen`,
          big: s.caption,
          fact: s.fact?.text,
          ago: s.publishAt === undefined ? undefined : ageLabel(now, s.publishAt),
        })),
    ]
  }
  return (
    <>
      <div className="stories">
        {tokohList.filter((t) => active.includes(t.id)).map((t) => {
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
        <button className="st" onClick={() => setOpen([{ kind: 'quiz', ...quizOfTheDay(now) }])}>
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
            onClick={focusSignup}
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

function StoryViewer({ slides, close }: { slides: Slide[]; close: () => void }) {
  const ui = useUI()
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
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
            <div className="sbody quiz" style={{ background: 'var(--navy)' }}>
              <span className="lbl2">JALAN SIAPA? · KUIZ HARI INI</span>
              <div className="big">{s.question.q[ui.lang]}</div>
              <div className="poll">
                {optionsOf(s.question).map((o) => (
                  <button
                    key={o.ms}
                    onClick={() => setPick(pick ?? o.ms)}
                    className={pick === null ? '' : o.ms === s.question.right.ms ? 'ok' : o.ms === pick ? 'no' : ''}
                  >
                    {o[ui.lang]}
                  </button>
                ))}
              </div>
              <div role="status">
                {pick !== null && (
                  <div className="factcard">
                    <b>{ui.t.factHeading}</b>
                    <br />
                    {s.question.fact[ui.lang]}
                  </div>
                )}
              </div>
              {pick !== null && (
                <Link className="shopbtn" to="/tokoh/$profile" params={{ profile: tokoh[s.id].uuid }} hash="kuiz">
                  {ui.lang === 'ms' ? `Kuiz penuh ${tokoh[s.id].name}` : `Full ${tokoh[s.id].name} quiz`}
                </Link>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="sh">
              <img src={tokoh[s.t].avatar} alt="" />
              <b>{tokoh[s.t].handle}</b>
              {s.ago && ` · ${s.ago}`}
              {s.id && (
                <Link to="/p/$id" params={{ id: s.id }} className="perma">
                  {ui.t.viewPost}
                </Link>
              )}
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
