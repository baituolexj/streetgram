import { createFileRoute, Link } from '@tanstack/react-router'
import { useRef } from 'react'
import { useUI } from '../components/ui'
import { useShopLinks } from '../lib/useReels'
import { checkoutLinks } from '../lib/links'
import { productById, products } from '../data/products'

export const Route = createFileRoute('/kedai')({
  validateSearch: (search): { product?: string } =>
    typeof search.product === 'string' && search.product !== 'comic' && productById(search.product) ? { product: search.product } : {},
  head: () => ({ meta: [{ title: 'Kedai Jalan Malaysia · streetgram' }] }),
  component: Shop,
})

function Shop() {
  const { t, lang } = useUI()
  const { product: id } = Route.useSearch()
  const p = productById(id) ?? products[0]
  const ms = lang === 'ms'
  const L = (x: { ms: string; en: string }) => (ms ? x.ms : x.en)
  const viewer = useRef<HTMLDialogElement>(null)
  const links = checkoutLinks(useShopLinks(), {
    comic: import.meta.env.VITE_GUMROAD_COMIC_URL,
    cards: import.meta.env.VITE_GUMROAD_CARDS_URL,
  })
  const url = links[p.id]
  const alt = L(p.alt)
  const preview = p.kind === 'cards' ? (ms ? 'Contoh kad' : 'Sample card') : (ms ? 'Kulit komik' : 'Comic cover')
  return (
    <section className="sinfo shop-page">
      <h1>{t.shopTitle}</h1>
      <nav className="shop-products" aria-label={t.navShop}>
        {products.map((q) => (
          <Link key={q.id} to="/kedai" search={q.id === 'comic' ? {} : { product: q.id }} activeOptions={{ exact: true, includeSearch: true }}>
            {q.title}
          </Link>
        ))}
      </nav>
      <article className="product-detail">
        <button className="product-art" aria-label={ms ? 'Besarkan imej' : 'Enlarge image'} onClick={() => viewer.current?.showModal()}>
          <img src={p.image} alt={alt} width={p.width} height={p.height} />
          <span>{preview} ⤢</span>
        </button>
        <div className="product-info">
          <div className="product-heading">
            <h2>{p.title}</h2>
            <strong>{p.price}</strong>
          </div>
          <b>{L(p.meta)}</b>
          <p>{L(p.blurb)}</p>
          {p.kind === 'comic' && <p className="note">{ms ? 'Dramatisasi sejarah untuk pembaca berumur 8 tahun ke atas, ibu bapa dan guru.' : 'A historical dramatization for readers aged 8+, parents and teachers.'}</p>}
          {url ? (
            <a className="shopbtn" href={url} target="_blank" rel="noopener">{ms ? 'Beli di Gumroad' : 'Buy on Gumroad'} ↗</a>
          ) : <strong>{ms ? 'Jualan akan dibuka tidak lama lagi.' : 'Available for purchase soon.'}</strong>}
        </div>
      </article>
      <dialog className="art-viewer" ref={viewer} aria-label={preview} onClick={e => { if (e.target === e.currentTarget) viewer.current?.close() }}>
        <button onClick={() => viewer.current?.close()} aria-label={ms ? 'Tutup' : 'Close'}>×</button>
        <div className="art-scroll" tabIndex={0}><img src={p.image} alt={alt} /></div>
      </dialog>
      <p className="note">{ms ? 'Lawatan jalan kaki KL · Peta dan laluan akan menyusul.' : 'KL walking tour · Map and route coming soon.'}</p>
    </section>
  )
}
