import { createFileRoute } from '@tanstack/react-router'
import { renderMamakPage } from '../lib/mamak-page'

export const Route = createFileRoute('/mamak')({
  server: {
    handlers: {
      GET: () => new Response(renderMamakPage(), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
        },
      }),
    },
  },
})
