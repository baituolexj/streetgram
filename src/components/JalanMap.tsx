import { useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { Street } from '../data/streets'
import type { WorldSnapshot } from '../lib/world'
import { type Tokoh, tokoh } from '../data/tokoh'

const TILES = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}

// Leaflet touches window on import, so it loads in the browser only.
export function JalanMap({ streets, world }: { streets: Street[]; world?: WorldSnapshot | null }) {
  const box = useRef<HTMLDivElement>(null)
  const markers = useRef(new Map<string, import('leaflet').Marker>())
  const latestWorld = useRef(world)
  latestWorld.current = world
  function updateMarkers(snapshot: WorldSnapshot | null | undefined) {
    for (const [slug, marker] of markers.current) {
      const active = snapshot?.places.filter(p => p.street === slug) ?? []
      const el = marker.getElement()
      el?.classList.toggle('world-active', active.some(p => p.active))
      el?.classList.toggle('world-featured', active.some(p => p.featured))
      if (el) el.title = marker.options.title + (active.length ? ' · Fiksyen: ' + active.map(p => tokoh[p.tokoh].name + ' ' + p.activity).join(' · ') : '')
    }
  }
  useEffect(() => { updateMarkers(world) }, [world])
  const navigate = useNavigate()
  // The reel card lives outside Leaflet so the map box never clips it; it sits on the side away from the pin.
  const [preview, setPreview] = useState<{ t: Tokoh; side: 'left' | 'right' } | null>(null)
  useEffect(() => {
    let map: import('leaflet').Map | undefined
    let gone = false
    import('leaflet').then((L) => {
      if (gone || !box.current) return
      map = L.map(box.current, { scrollWheelZoom: false, zoomControl: true, attributionControl: true })
      L.tileLayer(TILES.url, { attribution: TILES.attribution, maxZoom: 19 }).addTo(map)
      for (const s of streets) {
        const icon = L.divIcon({
          className: s.soon ? 'mdot' : 'mpin',
          html: s.soon ? `<i></i><span>${s.plate}</span>` : `<span class="plate"><span>${s.plate}</span></span>`,
          iconSize: [0, 0],
        })
        const marker = L.marker([s.pin.lat, s.pin.lng], { icon, title: s.plate, riseOnHover: true, zIndexOffset: s.soon ? 0 : 1000 })
          .on('click', () => navigate({ to: '/jalan/$slug', params: { slug: s.slug } }))
          .addTo(map)
        markers.current.set(s.slug, marker)
        const t = s.tokoh && tokoh[s.tokoh]
        if (t && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          marker
            .on('mouseover', () => {
              const x = map!.latLngToContainerPoint(marker.getLatLng()).x
              setPreview({ t, side: x < map!.getSize().x / 2 ? 'right' : 'left' })
            })
            .on('mouseout', () => setPreview(null))
      }
      const m = map
      const labels = () => m.getContainer().classList.toggle('far', m.getZoom() < 14)
      m.on('zoomend', labels)
      // Open on KL. Streets in other towns are still pinned, a zoom-out away.
      const kl = streets.filter((s) => !s.city)
      m.fitBounds(L.latLngBounds((kl.length ? kl : streets).map((s) => [s.pin.lat, s.pin.lng])), { padding: [48, 48] })
      labels()
      updateMarkers(latestWorld.current)
    })
    return () => {
      gone = true
      map?.remove()
      markers.current.clear()
    }
  }, [streets, navigate])
  return (
    <div className="jmapwrap">
      <div className="jmap" ref={box} role="region" aria-label="Peta jalan di Kuala Lumpur" />
      {preview && (
        <figure className={`mreel ${preview.side}`} aria-hidden>
          <video src={`/api/video?file=${preview.t.reel.file}`} poster={preview.t.reel.poster} muted loop playsInline autoPlay />
          <figcaption>{preview.t.name}</figcaption>
        </figure>
      )}
    </div>
  )
}
