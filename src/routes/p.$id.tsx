import { createFileRoute, notFound } from '@tanstack/react-router'
import { PostCard, StatusCard } from '../components/Feed'
import { postAt } from '../data/feed'
import { tokoh } from '../data/tokoh'
import { loadNpcFeed } from '../lib/npc.functions'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/p/$id')({
  loader: async ({ params }) => {
    const { serverNow, items } = await loadNpcFeed()
    const link = postAt(new Date(serverNow), items, params.id)
    if (!link) throw notFound()
    return { serverNow, link }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const link = loaderData.link
    const t = tokoh[link.post.tokoh]
    return seo({
      title: `${t.name} (@${t.handle}): “${link.post.caption}” · streetgram`,
      description: link.post.caption,
      path: `/p/${link.post.id}`,
      image: link.kind === 'photo' && !link.post.video ? link.post.image : t.reel.poster,
      type: 'article',
    })
  },
  component: Permalink,
})

function Permalink() {
  const { serverNow, link } = Route.useLoaderData()
  return link.kind === 'photo' ? <PostCard p={link.post} showWhy={false} /> : <StatusCard s={link.post} now={serverNow} />
}
