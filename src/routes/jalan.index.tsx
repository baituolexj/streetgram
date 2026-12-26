import { createFileRoute } from '@tanstack/react-router'
import { StreetIndex, streetSearch } from '../components/StreetIndex'
import { loadWorldMap } from '../lib/npc.functions'
import { streetIndexHead } from '../lib/street-head'

export const Route = createFileRoute('/jalan/')({
  validateSearch: streetSearch,
  head: () => streetIndexHead('ms'),
  loader: () => loadWorldMap(),
  component: () => <StreetIndex base="/jalan" search={Route.useSearch()} catalog={Route.useLoaderData().catalog} />,
})
