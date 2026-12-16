import { createFileRoute } from '@tanstack/react-router'
import { isActiveTokoh } from '../../data/personas'
import { tokohByUuidOrSlug } from '../../data/tokoh'
import { tokohAgent } from '../../lib/npc.server'
import { cfEnv, isAdmin, json } from '../../lib/photos.server'

export const Route = createFileRoute('/api/admin/npc-wake')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!cfEnv.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not set' }, 503)
        if (!isAdmin(request)) return json({ error: 'unauthorised' }, 401)
        const param = new URL(request.url).searchParams.get('tokoh') ?? ''
        const id = tokohByUuidOrSlug(param)
        if (!id || !isActiveTokoh(id)) return json({ error: `no active tokoh "${param}"` }, 404)
        const r = await (await tokohAgent(id)).wake('manual')
        return json(r, r.outcome === 'failed' ? 502 : 200, { 'cache-control': 'no-store' })
      },
    },
  },
})
