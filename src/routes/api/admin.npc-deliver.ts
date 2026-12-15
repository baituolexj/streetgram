import { createFileRoute } from '@tanstack/react-router'
import { isActiveTokoh } from '../../data/personas'
import { parseMediaKey } from '../../lib/npc-media'
import { tokohAgent } from '../../lib/npc.server'
import { cfEnv, isAdmin, json } from '../../lib/photos.server'

// Hands a made picture or reel back to the tokoh that asked for it. See docs/npc-agents/README.md.
export const Route = createFileRoute('/api/admin/npc-deliver')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!cfEnv.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not set' }, 503)
        if (!isAdmin(request)) return json({ error: 'unauthorised' }, 401)
        const url = new URL(request.url)
        const form = request.headers.get('content-type')?.includes('form') ? await request.formData() : null
        const key = url.searchParams.get('key') ?? ''
        const alt = String(form?.get('alt') ?? url.searchParams.get('alt') ?? '').replace(/\s+/g, ' ').trim()
        const parsed = parseMediaKey(key)
        if (!parsed || !isActiveTokoh(parsed.tokoh)) return json({ error: 'key must be npc/<active tokoh uuid>/<issue>.<jpg|jpeg|png|webp|mp4>' }, 400)
        if (!alt || alt.length > 200) return json({ error: 'alt text is required, at most 200 characters' }, 400)
        if (!(await cfEnv.UPLOADS?.head(key))) return json({ error: `no object ${key} in R2` }, 404)
        const r = await (await tokohAgent(parsed.tokoh)).deliver({ request: parsed.request, media: parsed.media, file: key, alt })
        return json(r, r.ok ? 200 : 409, { 'cache-control': 'no-store' })
      },
    },
  },
})
