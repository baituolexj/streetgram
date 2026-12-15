import type { Tokoh } from '../data/tokoh'
import { useReelLink } from '../lib/useReels'
import { useUI } from './ui'

export function ReelPoster({ person, layout }: { person: Tokoh; layout: 'feed' | 'grid' | 'gallery' }) {
  const { t, lang } = useUI()
  const url = useReelLink(person)
  const className = 'reel-poster ' + (layout === 'feed' ? 'media' : layout === 'gallery' ? 'rc' : 'gridlink tall')
  const poster = (
    <>
      <img src={person.reel.poster} alt="" />
      {layout === 'feed' && <span className="ai">{lang === 'ms' ? 'Dramatisasi' : 'Dramatization'} · AI</span>}
      {url && <span className="play" aria-hidden="true"><span>▶</span></span>}
      <span className="reel-label">
        {layout === 'gallery' && <strong>{person.name}</strong>}
        {url ? <span>{t.watchYoutube} ↗</span> : t.youtubeSoon}
      </span>
    </>
  )
  return url ? (
    <a className={className} href={url} target="_blank" rel="noopener" aria-label={`${t.watchYoutube} — ${person.name}`}>
      {poster}
    </a>
  ) : (
    <div className={className}>{poster}</div>
  )
}
