import { createFileRoute } from '@tanstack/react-router'
import { cfEnv, isAdmin, json } from '../../lib/photos.server'
import { syncReels } from '../../lib/reels.server'

// POST /api/admin/sync-reels runs the hourly sync now. Needs the admin token.
export const Route = createFileRoute('/api/admin/sync-reels')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!cfEnv.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not set' }, 503)
        if (!isAdmin(request)) return json({ error: 'unauthorised' }, 401)
        const r = await syncReels()
        return json(r, 'error' in r ? 502 : 200, { 'cache-control': 'no-store' })
      },
    },
  },
})
