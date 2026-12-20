import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useUI } from '../components/ui'
import { useShopLinks } from '../lib/useReels'
import { checkoutLinks } from '../lib/links'
import { type Product, productById, products } from '../data/products'

export const Route = createFileRoute('/kedai')({
  validateSearch: (search): { product?: string } =>
    typeof search.product === 'string' && productById(search.product) ? { product: search.product } : {},
  head: () => ({ meta: [{ title: 'Kedai Jalan Malaysia · streetgram' }] }),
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
  const selected = productById(picked)
  const featured = selected?.kind === 'comic' && links[selected.id] ? selected : undefined
  useEffect(() => {
    if (picked && !featured) document.getElementById(`p-${picked}`)?.scrollIntoView({ block: 'center' })
  }, [picked, featured])

  const buy = (p: Product, url: string) => (
    <a className="kbuy" href={url} target="_blank" rel="noopener" aria-label={ms ? `Beli ${p.title} di Gumroad, ${p.price}` : `Buy ${p.title} on Gumroad, ${p.price}`}>
      {ms ? 'Beli' : 'Buy'}{featured === p && ` · ${p.price} · Gumroad`} ↗
    </a>
  )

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
        <b>{p.kind === 'comic' && url ? <Link to="/kedai" search={{ product: p.id }}>{p.title}</Link> : p.title}</b>
        <small>{L(p.short)}</small>
        {url ? buy(p, url) : (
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
        {featured && (
          <article className="comic-focus" key={featured.id} aria-labelledby="comic-title">
            <img src={featured.image} alt={L(featured.alt)} width={featured.width} height={featured.height} />
            <div>
              <small>{L(featured.short)}</small>
              <h2 id="comic-title">{featured.title}</h2>
              <strong>BM / 中文 · 2 PDF · {ms ? '10 muka surat' : '10 pages'}</strong>
              <p>{ms ? 'Dramatisasi sejarah · Umur 8+' : 'Historical dramatization · Ages 8+'}</p>
              {buy(featured, links[featured.id]!)}
            </div>
            {featured.id === 'comic' && <YapSample ms={ms} />}
            <p>{L(featured.blurb)}</p>
          </article>
        )}
        <h2 className="krow">{featured ? (ms ? 'Komik lain' : 'More comics') : (ms ? 'Siri komik' : 'Comic series')}</h2>
        <ul className="kshelf">{products.filter((p) => p.kind === 'comic' && p !== featured).map(item)}</ul>
        <h2 className="krow">{ms ? 'Kad kuiz' : 'Quiz cards'}</h2>
        <ul className="kshelf">{products.filter((p) => p.kind === 'cards').map(item)}</ul>
        <p className="kfoot">{ms ? 'Semua barang ialah PDF, dibayar dan dimuat turun melalui Gumroad.' : 'Everything is a PDF, paid for and downloaded via Gumroad.'}</p>
      </div>
    </section>
  )
}

// The same two public story pages as the original bilingual preview.
function YapSample({ ms }: { ms: boolean }) {
  const [edition, setEdition] = useState<'bm' | 'zh'>('bm')
  return (
    <details className="comic-sample">
      <summary>{ms ? 'Baca 2 halaman percuma' : 'Read 2 free pages'} · BM / 中文</summary>
      <div role="group" aria-label={ms ? 'Bahasa komik' : 'Comic language'}>
        <button aria-pressed={edition === 'bm'} onClick={() => setEdition('bm')}>BM</button>
        <button aria-pressed={edition === 'zh'} onClick={() => setEdition('zh')} lang="zh">中文</button>
      </div>
      {([2, 3] as const).map((page) => (
        <img key={page} loading="lazy" width="1200" height="1800" src={`/img/ada-kerja-tak-${edition}-${page}.jpg`}
          alt={`Ada Kerja Tak? · ${edition === 'bm' ? 'BM' : '中文'} · ${ms ? 'Muka surat' : 'Page'} ${page}`} />
      ))}
    </details>
  )
}
