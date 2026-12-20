import { Link } from '@tanstack/react-router'
import { tokoh } from '../data/tokoh'
import type { WorldSnapshot } from '../lib/world'

export function WorldNow({ world, map = false }: { world: WorldSnapshot; map?: boolean }) {
  const { arc, chapter, places } = world
  return (
    <section className="world-now" aria-label="Dunia fiksyen Streetgram">
      <div className="world-head">
        <span className="world-live"><i aria-hidden /> Dunia fiksyen · Masa Malaysia</span>
        {!map && <Link to="/jalan" className="world-link">Lihat peta →</Link>}
      </div>
      <h2>{arc.title}</h2>
      <div className="world-chapter"><b>{chapter.title}</b><span>Hari {chapter.index + 1} / 7</span></div>
      <div className="world-progress" aria-label={`Bab ${chapter.index + 1} daripada 7`}>
        {Array.from({ length: 7 }, (_, i) => <span key={i} className={i <= chapter.index ? 'done' : ''} />)}
      </div>
      <div className="world-cast">
        {chapter.participants.map(id => {
          const place = places.find(p => p.tokoh === id)
          return <Link key={id} to="/tokoh/$profile" params={{ profile: tokoh[id].uuid }} className="world-person">
            <img src={tokoh[id].avatar} width="32" height="32" alt="" loading="lazy" />
            <span><b>{tokoh[id].name}</b><small>{place?.activity}</small></span>
          </Link>
        })}
      </div>
      {world.encounter && <p className="world-prev">☕ Pertemuan rekaan: {world.encounter.participants.map(id => tokoh[id].name).join(' · ')}</p>}
      {chapter.previous && <p className="world-prev">Bab sebelumnya: {chapter.previous}</p>}
    </section>
  )
}
