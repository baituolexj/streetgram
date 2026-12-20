import { ComicLink } from '../components/ComicLink'
import { Tanya } from '../components/Tanya'
import { useEffect, useRef, useState } from 'react'
import { RiGridLine } from 'react-icons/ri'
import { productById } from '../data/products'
import { checkoutLinks } from '../lib/links'
import { useShopLinks } from '../lib/useReels'
import { ReelPoster } from '../components/ReelPoster'
import { useUI } from '../components/ui'
import { createFileRoute } from '@tanstack/react-router'
import { tokoh, tokohList, upcoming } from '../data/tokoh'

export const Route = createFileRoute('/reels')({
  head: () => ({ meta: [{ title: 'Reels · streetgram' }] }),
  component: Reels,
})

function Reels() {
  const { t, lang } = useUI()
  return (
    <>
      <PilotReel />
      <Tanya />
      <section className="sinfo" id="galeri">
        <div className="reels-heading">
          <h1>Reels</h1>
          <a className="shorts-link" href="https://www.youtube.com/@liongkhaijiet5014/shorts" target="_blank" rel="noopener">
            <span aria-hidden="true">▶</span>{lang === 'ms' ? 'Ikuti di YouTube' : 'Follow on YouTube'} ↗
          </a>
        </div>
        <p className="note">{lang === 'ms' ? 'Filem pendek dengan visual dan suara AI.' : 'Short films with AI visuals and voices.'}</p>
        <div className="rgrid">
          {tokohList.map((person) => (
            <div key={person.id} className="reel-entry">
              <ReelPoster person={person} layout="gallery" />
              <ComicLink person={person} />
            </div>
          ))}
          {upcoming[0] && (
            <div className="rc soon">
              <b>{upcoming[0]}</b>
              <span className="note">{t.episodeSoon}</span>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function PilotReel() {
  const ms = useUI().lang === 'ms'
  const player = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.current?.pause()
    })
    if (player.current) observer.observe(player.current)
    return () => observer.disconnect()
  }, [])
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const { reel } = tokoh.ramlee
  const comic = productById('suara-siapa')!
  const link = checkoutLinks(useShopLinks())[comic.id]
  return (
    <section className="sg-reel" aria-label="P. Ramlee">
      <div className="sg-screen">
        {failed ? (
          <a href={reel.youtube} target="_blank" rel="noopener">{ms ? 'Tonton di YouTube' : 'Watch on YouTube'} ↗</a>
        ) : (
          <video ref={player} controls playsInline preload="metadata" poster="/img/ramlee-studio.jpg"
            src={'/api/video?file=' + reel.file} aria-label="P. Ramlee"
            onPlay={() => setPlaying(true)} onEnded={() => setPlaying(false)} onError={() => setFailed(true)} />
        )}
        {!playing && !failed && <strong>{ms ? 'Dulu, namanya' : 'It used to be called'}<br />Jalan Parry.</strong>}
        <span>{ms ? 'Dramatisasi' : 'Dramatization'} · AI</span>
        <a className="sg-gallery" href="#galeri" aria-label={ms ? 'Semua Reels' : 'All Reels'}><RiGridLine /></a>
      </div>
      {link && <a className="sg-comic" href={link} target="_blank" rel="noopener">
        <span className="kcover"><img src={comic.image} alt="" /></span>
        <span>{ms ? 'Dari episod ini' : 'From this episode'}<strong>{comic.title}</strong></span>
        <u>{ms ? 'Lihat komik' : 'View comic'}</u>
      </a>}
    </section>
  )
}
