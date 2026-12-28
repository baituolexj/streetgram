import { createFileRoute, notFound } from '@tanstack/react-router'
import { PostCard, StatusCard } from '../components/Feed'
import { postAt } from '../data/feed'
import { loadNpcFeed } from '../lib/npc.functions'
import { postPage, seo } from '../lib/seo'

export const Route = createFileRoute('/p/$id')({
  loader: async ({ params }) => {
    const { serverNow, items } = await loadNpcFeed()
    const link = postAt(new Date(serverNow), items, params.id)
    if (!link) throw notFound()
    return { serverNow, link }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    return seo(postPage(loaderData.link))
  },
  component: Permalink,
})

function Permalink() {
  const { serverNow, link } = Route.useLoaderData()
  return link.kind === 'photo' ? <PostCard p={link.post} showWhy={false} /> : <StatusCard s={link.post} now={serverNow} />
}
