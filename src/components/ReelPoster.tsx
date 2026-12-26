import { useEffect, useRef, useState } from 'react'
import { tokohList, type Tokoh } from '../data/tokoh'
import { useUI } from './ui'
import { useSyncedReels } from '../lib/useReels'

export function ReelPoster({ person, layout }: { person: Tokoh; layout: 'feed' | 'grid' | 'gallery' }) {
  const { t, lang } = useUI()
  const [open, setOpen] = useState(false)
  // Hand-set link first, then the hourly channel sync (/api/reels), so a new Short shows up without a code change.
  const synced = useSyncedReels()
  const youtube = person.reel.youtube ?? synced?.[person.handle]?.url
  const className = 'reel-poster ' + (layout === 'feed' ? 'media' : layout === 'gallery' ? 'rc' : 'gridlink tall')
  // No copy in R2 yet: link out to the Short on YouTube instead of opening the player.
  if (!person.reel.file) {
    const inner = (
      <>
        <img src={person.reel.poster} alt="" loading={layout === 'grid' ? 'lazy' : undefined} />
        {layout === 'feed' && <span className="ai">{lang === 'ms' ? 'Dramatisasi' : 'Dramatization'} · AI</span>}
        <span className="reel-label">
          {layout === 'gallery' && <strong>{person.name}</strong>}
          {youtube ? (lang === 'ms' ? 'Tonton di YouTube ↗' : 'Watch on YouTube ↗') : t.episodeSoon}
        </span>
      </>
    )
    return youtube ? (
      <a className={className} href={youtube} target="_blank" rel="noopener" aria-label={`${lang === 'ms' ? 'Tonton di YouTube' : 'Watch on YouTube'} — ${person.name}`}>
        {inner}
      </a>
    ) : (
      <div className={className}>{inner}</div>
    )
  }
  return (
    <>
      <button className={className} onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={`${t.playReel} — ${person.name}`}>
        <img src={person.reel.poster} alt="" loading={layout === 'grid' ? 'lazy' : undefined} />
        {layout === 'feed' && <span className="ai">{lang === 'ms' ? 'Dramatisasi' : 'Dramatization'} · AI</span>}
        <span className="play" aria-hidden="true"><span>▶</span></span>
        <span className="reel-label">
          {layout === 'gallery' && <strong>{person.name}</strong>}
          {t.playReel}
        </span>
      </button>
      {open && <ReelViewer person={person} gallery={layout === 'gallery'} close={() => setOpen(false)} />}
    </>
  )
}

const playable = tokohList.filter((p) => p.reel.file)

function ReelViewer({ person, gallery, close }: { person: Tokoh; gallery: boolean; close: () => void }) {
  const { t } = useUI()
  const dialog = useRef<HTMLDialogElement>(null)
  const touchY = useRef<number | null>(null)
  const [index, setIndex] = useState(playable.findIndex((p) => p.id === person.id))
  const [failed, setFailed] = useState(false)
  const current = playable[index]!
  const move = (step: number) => {
    if (!gallery || !playable[index + step]) return
    setFailed(false)
    setIndex(index + step)
  }

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="reel-viewer"
      aria-label={current.name}
      onCancel={close}
      onClick={(event) => { if (event.target === event.currentTarget) close() }}
      onTouchStart={(event) => { touchY.current = event.touches.length === 1 ? event.touches[0].clientY : null }}
      onTouchEnd={(event) => {
        if (touchY.current === null) return
        const dy = touchY.current - event.changedTouches[0].clientY
        if (Math.abs(dy) > 70) move(dy > 0 ? 1 : -1)
        touchY.current = null
      }}
    >
      <div className="reel-toolbar">
        <strong aria-live="polite">{current.name}</strong>
        {gallery && <>
          <button aria-label={t.previousReel} disabled={index === 0} onClick={() => move(-1)}>↑</button>
          <button aria-label={t.nextReel} disabled={index === playable.length - 1} onClick={() => move(1)}>↓</button>
        </>}
        <button aria-label={t.closeReel} onClick={close}>×</button>
      </div>
      {failed ? (
        <div className="reel-error">
          <p role="alert">{t.reelError}</p>
          <button onClick={() => setFailed(false)}>{t.retryReel}</button>
        </div>
      ) : (
        <video
          key={current.id}
          src={`/api/video?file=${current.reel.file}`}
          poster={current.reel.poster}
          aria-label={current.name}
          controls playsInline autoPlay
          onError={() => setFailed(true)}
        />
      )}
    </dialog>
  )
}
