import { createFileRoute, notFound } from '@tanstack/react-router'
import { PostCard, StatusCard } from '../components/Feed'
import { postAt } from '../data/feed'
import { tokoh } from '../data/tokoh'
import { loadNpcFeed } from '../lib/npc.functions'

export const Route = createFileRoute('/p/$id')({
  loader: async ({ params }) => {
    const { serverNow, items } = await loadNpcFeed()
    const link = postAt(new Date(serverNow), items, params.id)
    if (!link) throw notFound()
    return { serverNow, link }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { post, kind } = loaderData.link
    const t = tokoh[post.tokoh]
    return {
      meta: [
        { title: `${t.name} (@${t.handle}): “${post.caption}” · streetgram` },
        { name: 'description', content: post.caption },
        { property: 'og:title', content: `${t.name} · akaun fiksyen` },
        { property: 'og:description', content: post.caption },
        { property: 'og:image', content: kind === 'photo' ? post.image : t.reel.poster },
      ],
    }
  },
  component: Permalink,
})

function Permalink() {
  const { serverNow, link } = Route.useLoaderData()
  return link.kind === 'photo' ? <PostCard p={link.post} showWhy={false} /> : <StatusCard s={link.post} now={serverNow} />
}
