import { createFileRoute } from '@tanstack/react-router'
import { StreetIndex, streetSearch } from '../components/StreetIndex'
import { streetIndexHead } from '../lib/street-head'

export const Route = createFileRoute('/en/jalan/')({
  validateSearch: streetSearch,
  head: () => streetIndexHead('en'),
  component: () => <StreetIndex base="/en/jalan" search={Route.useSearch()} />,
})
