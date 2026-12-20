import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useUI } from '../components/ui'
import { useShopLinks } from '../lib/useReels'
import { checkoutLinks } from '../lib/links'
import { type Product, productById, products } from '../data/products'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/kedai')({
  validateSearch: (search): { product?: string } =>
    typeof search.product === 'string' && search.product !== 'comic' && productById(search.product) ? { product: search.product } : {},
  head: () =>
    seo({
      title: 'Kedai Jalan Malaysia: Komik dan Kad Kuiz Sejarah',
      description: 'Komik dan kad kuiz PDF tentang tokoh di sebalik nama jalan di Malaysia, dibayar dan dimuat turun melalui Gumroad.',
      path: '/kedai',
      image: products[0].image,
    }),
  component: Shop,
})

// A shophouse front: signboard, awning, and every product standing on a shelf with its price tag.
function Shop() {
  const { t, lang } = useUI()
  const { product: picked } = Route.useSearch()
  const ms = lang === 'ms'
  const L = (x: { ms: string; en: string }) => (ms ? x.ms : x.en)
  const links = checkoutLinks(useShopLinks(), {
    comic: import.meta.env.VITE_GUMROAD_COMIC_URL,
    cards: import.meta.env.VITE_GUMROAD_CARDS_URL,
  })
  useEffect(() => {
    if (picked) document.getElementById(`p-${picked}`)?.scrollIntoView({ block: 'center' })
  }, [picked])

  const item = (p: Product) => {
    const url = links[p.id]
    return (
      <li key={p.id} id={`p-${p.id}`} className={p.id === picked ? 'sel' : undefined}>
        <div className="kgood">
          <span className={p.kind === 'comic' ? 'kcover' : 'kcover card'}>
            <img src={p.image} alt={L(p.alt)} width={p.width} height={p.height} />
          </span>
          <span className="ktag">{p.price}</span>
        </div>
        <b>{p.title}</b>
        <small>{L(p.short)}</small>
        {url ? (
          <a className="kbuy" href={url} target="_blank" rel="noopener" aria-label={ms ? `Beli ${p.title} di Gumroad, ${p.price}` : `Buy ${p.title} on Gumroad, ${p.price}`}>
            {ms ? 'Beli' : 'Buy'} ↗
          </a>
        ) : (
          <span className="ksoon">{ms ? 'Akan datang' : 'Coming soon'}</span>
        )}
      </li>
    )
  }
  return (
    <section className="sinfo kedai">
      <header className="ksign">
        <small>Kuala Lumpur</small>
        <h1>{t.shopTitle}</h1>
        <small>{ms ? 'Komik · Kad Kuiz · PDF' : 'Comics · Quiz cards · PDF'}</small>
      </header>
      <div className="kawning" aria-hidden />
      <div className="kfront">
        <h2 className="krow">{ms ? 'Siri komik' : 'Comic series'}</h2>
        <ul className="kshelf">{products.filter((p) => p.kind === 'comic').map(item)}</ul>
        <h2 className="krow">{ms ? 'Kad kuiz' : 'Quiz cards'}</h2>
        <ul className="kshelf">{products.filter((p) => p.kind === 'cards').map(item)}</ul>
        <p className="kfoot">{ms ? 'Semua barang ialah PDF, dibayar dan dimuat turun melalui Gumroad.' : 'Everything is a PDF, paid for and downloaded via Gumroad.'}</p>
      </div>
    </section>
  )
}
