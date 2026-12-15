import { createFileRoute } from '@tanstack/react-router'
import { tokohList } from '../../data/tokoh'
import { applyLinks } from '../../lib/links'
import { cfEnv, isAdmin, json } from '../../lib/photos.server'
import { readLinks, readReels, writeLinks } from '../../lib/reels.server'

// /admin → Terbit. GET shows manual + synced links; POST { youtube?: {handle: url|null}, shop?: {comic|cards: url|null} }.
export const Route = createFileRoute('/api/admin/links')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!cfEnv.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not set' }, 503)
        if (!isAdmin(request)) return json({ error: 'unauthorised' }, 401)
        const [links, sync] = await Promise.all([readLinks(), readReels()])
        return json({ links, sync }, 200, { 'cache-control': 'no-store' })
      },
      POST: async ({ request }) => {
        if (!cfEnv.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not set' }, 503)
        if (!isAdmin(request)) return json({ error: 'unauthorised' }, 401)
        if (!cfEnv.UPLOADS) return json({ error: 'no bucket' }, 503)
        const patch = await request.json().catch(() => null)
        if (!patch || typeof patch !== 'object') return json({ error: 'bad body' }, 400)
        const next = applyLinks(await readLinks(), patch, tokohList.map((t) => t.handle))
        if (typeof next === 'string') return json({ error: next }, 400)
        await writeLinks(next)
        return json({ links: next }, 200, { 'cache-control': 'no-store' })
      },
    },
  },
})
