import { createFileRoute, redirect } from '@tanstack/react-router'

// The feed is written in Malay, so English starts at the street list.
export const Route = createFileRoute('/en/')({
  beforeLoad: () => {
    throw redirect({ to: '/en/jalan', statusCode: 301 })
  },
})
