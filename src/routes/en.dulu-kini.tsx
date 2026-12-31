import { createFileRoute } from '@tanstack/react-router'
import { StreetCollection } from '../components/StreetCollection'
import { collectionHead } from '../lib/street-head'

export const Route = createFileRoute('/en/dulu-kini')({
  head: () => collectionHead('en'),
  component: StreetCollection,
})
