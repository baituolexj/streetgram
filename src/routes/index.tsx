import { createFileRoute, Link } from '@tanstack/react-router'
import { useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { PostCard, ProductCard, ReelCard, StatusCard, StoryRow } from '../components/Feed'
import { SatireReelCard } from '../components/SatireReel'
import { satireReels } from '../data/satire'
import { WorldNow } from '../components/WorldNow'
import { useUI } from '../components/ui'
import { tokoh } from '../data/tokoh'
import { feedAt, type FeedPhoto, type FeedStatus } from '../data/feed'
import { loadNpcFeed } from '../lib/npc.functions'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/')({
  head: () =>
    seo({
      title: 'Jalan Malaysia: Siapa di Sebalik Nama Jalan di KL?',
      description: 'Siapa di sebalik nama jalan di Kuala Lumpur? Kenali tokoh, tonton filem pendek, dan lihat jalan itu dulu dan kini.',
      path: '/',
    }),
  loader: () => loadNpcFeed(),
  component: Home,
})

function Home() {
  const [tab, setTab] = useState<'untuk' | 'ikuti'>('untuk')
  const ui = useUI()
  const router = useRouter()
  useEffect(() => {
    const timer = setInterval(() => { if (document.visibilityState === 'visible') void router.invalidate() }, 60_000)
    return () => clearInterval(timer)
  }, [router])
  const { serverNow, items, world, active } = Route.useLoaderData()
  const feed = feedAt(new Date(serverNow), items)
  // Stories that drew a like or comment from another tokoh join the feed as cards, newest first,
  // among the agents' own photos. The fixed photos follow.
  const talked = feed.statuses.filter((s) => s.publishAt !== undefined && (s.comments.length > 0 || s.likedBy.length > 0))
  const all: Array<FeedPhoto | FeedStatus> = [
    ...[...feed.photos.filter((p) => p.publishAt !== undefined), ...talked].sort((a, b) => b.publishAt! - a.publishAt!),
    ...feed.photos.filter((p) => p.publishAt === undefined),
  ]
  const list = tab === 'untuk' ? all : all.filter((p) => ui.follow.has(tokoh[p.tokoh].uuid))
  const card = (p: FeedPhoto | FeedStatus) =>
    p.kind === 'status' ? <StatusCard key={p.id} s={p} now={serverNow} /> : <PostCard key={p.id} p={p} showWhy={tab === 'untuk'} />
  return (
    <>
      <div className="hero">
        <h1>{ui.t.heroTitle}</h1>
        <p>{ui.t.heroSub}</p>
      </div>
      {world && tab === 'untuk' && <WorldNow world={world} />}
      <StoryRow active={active} statuses={feed.statuses} now={serverNow} />
      <div className="ftabs" role="tablist">
        <button role="tab" aria-selected={tab === 'untuk'} onClick={() => setTab('untuk')}>
          {ui.t.tabForYou}
        </button>
        <button role="tab" aria-selected={tab === 'ikuti'} onClick={() => setTab('ikuti')}>
          {ui.t.tabFollowing}
        </button>
      </div>
      {tab === 'ikuti' && list.length === 0 ? (
        <div className="box" style={{ margin: '18px 0', textAlign: 'center', padding: 24 }}>
          <p className="note" style={{ marginBottom: 12 }}>
            {ui.t.emptyFollowing}
          </p>
          <Link to="/jalan" className="mini">
            {ui.t.exploreTokoh}
          </Link>
        </div>
      ) : (
        <>
          {list.slice(0, 1).map(card)}
          {tab === 'untuk' && <ReelCard />}
          {list.slice(1, 3).map(card)}
          {tab === 'untuk' && satireReels[0] && <SatireReelCard reel={satireReels[0]} />}
          {tab === 'untuk' && <ProductCard />}
          {list.slice(3).map(card)}
        </>
      )}
    </>
  )
}
