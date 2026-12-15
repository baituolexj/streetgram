import { useEffect, useState } from 'react'
import { photoSrc, photoSrcSet } from '../lib/images'

interface Photo {
  key: string
  year: string
  credit: string
  licence: string
}

// Approved crowdsourced photos for a street. Empty state invites uploads.
export function RealPhotos({ street }: { street: string }) {
  const [photos, setPhotos] = useState<Photo[] | null>(null)
  useEffect(() => {
    fetch(`/api/photos?street=${encodeURIComponent(street)}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ photos?: Photo[] }>) : { photos: [] }))
      .then((j: { photos?: Photo[] }) => setPhotos(j.photos || []))
      .catch(() => setPhotos([]))
  }, [street])
  return (
    <>
      <div className="sec">
        Foto sebenar <span>dari orang ramai · disemak</span>
      </div>
      {photos === null ? (
        <p className="note">Memuat…</p>
      ) : photos.length === 0 ? (
        <p className="note">Belum ada foto sebenar untuk jalan ini. Jadilah yang pertama.</p>
      ) : (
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
      )}
    </>
  )
}
