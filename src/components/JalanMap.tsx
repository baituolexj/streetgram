import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { RiArrowRightSLine } from 'react-icons/ri'
import { streets, streetName, type Street } from '../data/streets'
import { tokoh } from '../data/tokoh'
import { useUI } from './ui'

export const cityOf = (s: Street) => s.city ?? 'Kuala Lumpur'
const streetPhotos: Record<string, string> = {
  ramlee: '/img/ramlee-sign.jpg',
  yap: '/img/street-yap.jpg',
  chan: '/img/street-chan.jpg',
  razak: '/img/street-razak.jpg',
  sambanthan: '/img/street-sambanthan.jpg',
}
const pinImage = (s: Street) => streetPhotos[s.tokoh!] ?? tokoh[s.tokoh!].avatar

export function JalanMap({ selected, choose }: { selected: Street; choose: (s: Street) => void }) {
  const ms = useUI().lang === 'ms'
  const city = cityOf(selected)
  const box = useRef<HTMLDivElement>(null)
  const markers = useRef(new Map<string, import('leaflet').Marker>())
  const latest = useRef({ selected, choose })
  function highlight(street: Street) {
    for (const [slug, marker] of markers.current) {
      const active = slug === street.slug
      marker.getElement()?.setAttribute('aria-pressed', String(active))
      marker.setZIndexOffset(active ? 1000 : 0)
    }
  }
  useEffect(() => {
    latest.current = { selected, choose }
    highlight(selected)
  }, [selected, choose])
  useEffect(() => {
    let map: import('leaflet').Map | undefined
    let resize: ResizeObserver | undefined
    let gone = false
    import('leaflet').then(L => {
      if (gone || !box.current) return
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      const local = streets.filter(s => s.tokoh && cityOf(s) === city)
      const m = map = L.map(box.current, {
        trackResize: false, scrollWheelZoom: false, zoomControl: false, zoomSnap: 0.1,
        // A rapid street selection can unmount the map during a pending zoom.
        zoomAnimation: false, fadeAnimation: !reduced, markerZoomAnimation: false,
      })
      m.attributionControl.setPrefix(false)
      L.control.zoom({ position: 'topright' }).addTo(m)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19,
      }).addTo(m)
      const fit = () => {
        if (gone) return
        m.invalidateSize({ pan: false })
        m.fitBounds(L.latLngBounds(local.map(s => s.pin)), {
          paddingTopLeft: [43, 150], paddingBottomRight: [55, 165], maxZoom: 16, animate: false,
        })
      }
      fit()
      for (const s of local) {
        const pin = document.createElement('img')
        pin.src = pinImage(s)
        pin.alt = ''
        pin.draggable = false
        const icon = L.divIcon({ className: 'sg-pin', html: pin, iconSize: [48, 60], iconAnchor: [24, 60] })
        const marker = L.marker(s.pin, { icon, title: streetName(s) }).addTo(m)
        const el = marker.getElement()!
        el.setAttribute('aria-label', streetName(s))
        el.addEventListener('keydown', e => {
          if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); latest.current.choose(s) }
        })
        marker.on('click', () => latest.current.choose(s))
        markers.current.set(s.slug, marker)
      }
      resize = new ResizeObserver(fit)
      resize.observe(box.current)
      highlight(latest.current.selected)
    })
    return () => {
      gone = true
      resize?.disconnect()
      map?.remove()
      markers.current.clear()
    }
  }, [city])
  return (
    <>
      <div className="sg-map" ref={box} role="region" aria-label={(ms ? 'Peta ' : 'Map of ') + city} />
      <Link className="sg-preview" to="/jalan/$slug" params={{ slug: selected.slug }}>
        <img src={pinImage(selected)} alt="" />
        <span aria-live="polite"><strong>{streetName(selected)}</strong><u>{ms ? 'Buka cerita' : 'Open story'}</u></span>
        <RiArrowRightSLine />
      </Link>
    </>
  )
}
