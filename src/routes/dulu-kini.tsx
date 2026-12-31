import { createFileRoute } from '@tanstack/react-router'
import { StreetCollection } from '../components/StreetCollection'
import { collectionHead } from '../lib/street-head'

export const Route = createFileRoute('/dulu-kini')({
  head: () => collectionHead('ms'),
  component: StreetCollection,
})
