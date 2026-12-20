import { useEffect, useState } from 'react'
import { photoSrc, photoSrcSet } from '../lib/images'

interface Photo {
  key: string
  year: string
  credit: string
  licence: string
}

// Approved crowdsourced photos for a street.
export function RealPhotos({ street }: { street: string }) {
  const [photos, setPhotos] = useState<Photo[] | null>(null)
  useEffect(() => {
    fetch(`/api/photos?street=${encodeURIComponent(street)}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ photos?: Photo[] }>) : { photos: [] }))
      .then((j: { photos?: Photo[] }) => setPhotos(j.photos || []))
      .catch(() => setPhotos([]))
  }, [street])
  if (!photos?.length) return null
  return (
    <>
      <div className="sec">
        Foto komuniti <span>dari orang ramai · disemak</span>
      </div>
      <div className="rphotos">
        {photos.map((p) => (
          <figure key={p.key}>
            <img
              src={photoSrc(p.key, 640)}
              srcSet={photoSrcSet(p.key)}
              sizes="(max-width: 700px) 50vw, 240px"
              alt={`Foto oleh ${p.credit || 'penyumbang'}`}
              loading="lazy"
            />
            <figcaption>
              <b>{p.credit || 'Penyumbang'}</b>
              {p.year ? ` · ${p.year}` : ''} · {p.licence}
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  )
}
