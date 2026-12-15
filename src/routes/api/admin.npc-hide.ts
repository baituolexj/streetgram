import { createFileRoute } from '@tanstack/react-router'
import { feedObject } from '../../lib/npc.server'
import { cfEnv, isAdmin, json } from '../../lib/photos.server'

export const Route = createFileRoute('/api/admin/npc-hide')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!cfEnv.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not set' }, 503)
        if (!isAdmin(request)) return json({ error: 'unauthorised' }, 401)
        const id = new URL(request.url).searchParams.get('id') ?? ''
        const hidden = await feedObject().hide(id)
        return json({ id, hidden }, hidden ? 200 : 404, { 'cache-control': 'no-store' })
      },
    },
  },
})
