import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { PostCard, ProductCard, ReelCard, StoryRow } from '../components/Feed'
import { useUI } from '../components/ui'
import { photoPosts } from '../data/tokoh'

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ property: 'og:image', content: '/img/yap-jalan.jpg' }] }),
  component: Home,
})

function Home() {
  const [tab, setTab] = useState<'untuk' | 'ikuti'>('untuk')
  const ui = useUI()
  const list = tab === 'untuk' ? photoPosts : photoPosts.filter((p) => ui.follow.has(p.tokoh) || p.tokoh === 'yap')
  return (
    <>
      <div className="hero">
        <h1>Kalau mereka hidup hari ini?</h1>
        <p>Agak-agak, apa yang mereka kongsi bila habis kerja atau lepak di kedai kopi?</p>
      </div>
      <StoryRow />
      <div className="ftabs" role="tablist">
        <button role="tab" aria-selected={tab === 'untuk'} onClick={() => setTab('untuk')}>
          Untuk anda
        </button>
        <button role="tab" aria-selected={tab === 'ikuti'} onClick={() => setTab('ikuti')}>
          Ikuti
        </button>
      </div>
      {list.slice(0, 1).map((p) => (
        <PostCard key={p.id} p={p} showWhy={tab === 'untuk'} />
      ))}
      <ReelCard id="yap" />
      {list.slice(1, 3).map((p) => (
        <PostCard key={p.id} p={p} showWhy={tab === 'untuk'} />
      ))}
      <ProductCard />
      {list.slice(3).map((p) => (
        <PostCard key={p.id} p={p} showWhy={tab === 'untuk'} />
      ))}
    </>
  )
}
