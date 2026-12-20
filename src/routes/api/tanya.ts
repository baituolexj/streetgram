import { createFileRoute } from '@tanstack/react-router'
import { tanyaRequest } from '../../lib/tanya/request.server'

export const Route = createFileRoute('/api/tanya')({
  server: { handlers: { POST: ({ request }) => tanyaRequest(request) } },
})
