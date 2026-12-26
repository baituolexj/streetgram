import { createFileRoute, notFound } from '@tanstack/react-router'
import { StreetPage } from '../components/StreetPage'
import { streetBySlug } from '../data/streets'
import { streetHead } from '../lib/street-head'

export const Route = createFileRoute('/en/jalan/$slug')({
  loader: ({ params }) => {
    if (!streetBySlug(params.slug)) throw notFound()
    return null
  },
  head: ({ params }) => streetHead(params.slug, 'en'),
  component: () => <StreetPage slug={Route.useParams().slug} />,
})
