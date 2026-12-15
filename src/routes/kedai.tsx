import { createFileRoute, Link } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { useUI } from '../components/ui'
import { useShopLinks } from '../lib/useReels'
import { checkoutLinks } from '../lib/links'

export const Route = createFileRoute('/kedai')({
  validateSearch: (search): { product?: 'cards' } => search.product === 'cards' ? { product: 'cards' } : {},
  head: () => ({ meta: [{ title: 'Kedai Jalan Malaysia · streetgram' }] }),
  component: Shop,
})

function Shop() {
  const { t, lang } = useUI()
  const { product } = Route.useSearch()
  const cards = product === 'cards'
  const ms = lang === 'ms'
  const viewer = useRef<HTMLDialogElement>(null)
  const links = checkoutLinks(useShopLinks(), {
    comic: import.meta.env.VITE_GUMROAD_COMIC_URL,
    cards: import.meta.env.VITE_GUMROAD_CARDS_URL,
  })
  const url = cards ? links.cards : links.comic
  const title = cards ? 'Jalan Siapa?' : 'Ada Kerja Tak?'
  const image = cards ? '/img/jalan-siapa-sample.png' : '/img/ada-kerja-tak.png'
  const alt = cards
    ? (ms ? 'Contoh kad 01 dengan tiga petunjuk tentang jalan di KL' : 'Sample card 01 with three clues about a KL street')
    : (ms ? 'Kulit komik Ada Kerja Tak? dalam BM dan bahasa Cina' : 'Ada Kerja Tak? comic covers in Malay and Chinese')
  const preview = cards ? (ms ? 'Contoh kad' : 'Sample card') : (ms ? 'Kulit komik' : 'Comic cover')
  return (
    <section className="sinfo shop-page">
      <h1>{t.shopTitle}</h1>
      <nav className="shop-products" aria-label={t.navShop}>
        <Link to="/kedai" search={{}} activeOptions={{ exact: true }}>Ada Kerja Tak?</Link>
        <Link to="/kedai" search={{ product: 'cards' }} activeOptions={{ exact: true }}>Jalan Siapa?</Link>
      </nav>
      <article className="product-detail">
        <button className="product-art" aria-label={ms ? 'Besarkan imej' : 'Enlarge image'} onClick={() => viewer.current?.showModal()}>
          <img src={image} alt={alt} />
          <span>{preview} ⤢</span>
        </button>
        <div className="product-info">
          <div className="product-heading">
            <h2>{title}</h2>
            <strong>{cards ? 'RM 15' : 'RM 7.99'}</strong>
          </div>
          <b>{cards ? (ms ? '12 kad kuiz cetak · Kuala Lumpur' : '12 printable quiz cards · Kuala Lumpur') : (ms ? 'PDF · 10 muka surat · BM / 中文' : 'PDF · 10 pages · Malay / 中文')}</b>
          {!cards && <ComicPreview ms={ms} />}
          <p>{cards
            ? (ms ? 'Baca petunjuk satu demi satu. Boleh teka nama jalan sebelum petunjuk ketiga?' : 'Read the clues one at a time. Can you name the street before the third clue?')
            : (ms ? 'Pada usia 17 tahun, Yap Ah Loy tiba di Melaka untuk mencari kerja. Bagaimana namanya boleh tertera pada papan tanda jalan di Kuala Lumpur?' : 'Yap Ah Loy arrived in Melaka at 17 looking for work. How did his name end up on a Kuala Lumpur street sign?')}</p>
          {!cards && <p className="note">{ms ? 'Dramatisasi sejarah untuk pembaca berumur 8 tahun ke atas, ibu bapa dan guru.' : 'A historical dramatization for readers aged 8+, parents and teachers.'}</p>}
          {url ? (
            <a className="shopbtn" href={url} target="_blank" rel="noopener">{ms ? 'Beli di Gumroad' : 'Buy on Gumroad'} ↗</a>
          ) : <strong>{ms ? 'Jualan akan dibuka tidak lama lagi.' : 'Available for purchase soon.'}</strong>}
        </div>
      </article>
      <dialog className="art-viewer" ref={viewer} aria-label={preview} onClick={e => { if (e.target === e.currentTarget) viewer.current?.close() }}>
        <button onClick={() => viewer.current?.close()} aria-label={ms ? 'Tutup' : 'Close'}>×</button>
        <div className="art-scroll" tabIndex={0}><img src={image} alt={alt} /></div>
      </dialog>
      <p className="note">{ms ? 'Lawatan jalan kaki KL · Peta dan laluan akan menyusul.' : 'KL walking tour · Map and route coming soon.'}</p>
    </section>
  )
}

function ComicPreview({ ms }: { ms: boolean }) {
  const reader = useRef<HTMLDialogElement>(null)
  const [edition, setEdition] = useState<'bm' | 'zh'>('bm')
  const [page, setPage] = useState<2 | 3>(2)
  const [zoom, setZoom] = useState(false)
  const heading = ms ? 'Pratonton komik' : 'Comic preview'
  const label = (n: number) => `${ms ? 'Muka surat' : 'Page'} ${n}`
  const image = (n: number) => `/img/ada-kerja-tak-${edition}-${n}.jpg`
  const descriptions = ms
    ? ['Yap Ah Loy tiba di Melaka dan mencari kerja di lombong.', 'Yap Ah Loy bekerja di lombong bijih timah.']
    : ['Yap Ah Loy arrives in Melaka and asks for work at a mine.', 'Yap Ah Loy works in a tin mine.']

  function show(n: 2 | 3) {
    setZoom(false)
    setPage(n)
    if (!reader.current?.open) reader.current?.showModal()
  }

  return (
    <section className="comic-preview" aria-label={heading}>
      <div className="preview-heading">
        <h3>{heading}</h3>
        <div role="group" aria-label={ms ? 'Bahasa komik' : 'Comic language'}>
          <button aria-pressed={edition === 'bm'} onClick={() => setEdition('bm')}>BM</button>
          <button aria-pressed={edition === 'zh'} onClick={() => setEdition('zh')} lang="zh">中文</button>
        </div>
      </div>
      <div className="preview-pages">
        {([2, 3] as const).map(n => (
          <button key={n} aria-haspopup="dialog" onClick={() => show(n)}>
            <img src={image(n)} width="1200" height="1800" alt={descriptions[n - 2]} />
            {label(n)} <span aria-hidden="true">⤢</span>
          </button>
        ))}
      </div>
      <dialog ref={reader} className="comic-reader" aria-label={heading}
        onClick={e => { if (e.target === e.currentTarget) reader.current?.close() }}
        onKeyDown={e => {
          if (zoom) return
          if (e.key === 'ArrowLeft') show(2)
          if (e.key === 'ArrowRight') show(3)
        }}>
        <div className="reader-bar">
          <button disabled={page === 2} aria-label={ms ? 'Sebelumnya' : 'Previous'} onClick={() => show(2)}>←</button>
          <strong aria-live="polite">{label(page)} · {edition === 'bm' ? 'BM' : '中文'}</strong>
          <button disabled={page === 3} aria-label={ms ? 'Seterusnya' : 'Next'} onClick={() => show(3)}>→</button>
          <button aria-label={ms ? 'Zum' : 'Zoom'} aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? '−' : '+'}</button>
          <button aria-label={ms ? 'Tutup' : 'Close'} onClick={() => reader.current?.close()}>×</button>
        </div>
        <div className="reader-page" key={page} tabIndex={0}>
          <img className={zoom ? 'zoomed' : ''} src={image(page)} alt={descriptions[page - 2]} />
        </div>
      </dialog>
    </section>
  )
}
