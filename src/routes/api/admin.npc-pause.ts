import { createFileRoute } from '@tanstack/react-router'
import { feedObject } from '../../lib/npc.server'
import { cfEnv, isAdmin, json } from '../../lib/photos.server'

export const Route = createFileRoute('/api/admin/npc-pause')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!cfEnv.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not set' }, 503)
        if (!isAdmin(request)) return json({ error: 'unauthorised' }, 401)
        const on = new URL(request.url).searchParams.get('on')
        if (on !== 'true' && on !== 'false') return json({ error: 'on must be true or false' }, 400)
        const paused = await feedObject().setPaused(on === 'true')
        return json({ paused }, 200, { 'cache-control': 'no-store' })
      },
    },
  },
})
