import { createFileRoute } from '@tanstack/react-router'
import { About } from '../components/About'
import { aboutPage, seo } from '../lib/seo'

export const Route = createFileRoute('/tentang')({
  head: () => seo(aboutPage('ms')),
  component: About,
})
