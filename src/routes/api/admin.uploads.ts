import { createFileRoute } from '@tanstack/react-router'
import { cfEnv, isAdmin, json, list, validKey } from '../../lib/photos.server'

// Review queue. Needs `Authorization: Bearer <ADMIN_TOKEN>`.
// Put Cloudflare Access in front of /admin and /api/admin as a second lock (see README).
export const Route = createFileRoute('/api/admin/uploads')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!cfEnv.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not set' }, 503)
        if (!isAdmin(request)) return json({ error: 'unauthorised' }, 401)
        const bucket = cfEnv.UPLOADS
        if (!bucket) return json({ pending: [] })
        return json({ pending: await list(bucket, 'pending/') }, 200, { 'cache-control': 'no-store' })
      },
      POST: async ({ request }) => {
        if (!cfEnv.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not set' }, 503)
        if (!isAdmin(request)) return json({ error: 'unauthorised' }, 401)
        const bucket = cfEnv.UPLOADS
        if (!bucket) return json({ error: 'no bucket' }, 503)
        const body = (await request.json().catch(() => ({}))) as { key?: string; action?: string }
        const key = body.key || ''
        if (!validKey(key, 'pending/')) return json({ error: 'bad key' }, 400)
        if (body.action === 'reject') {
          await bucket.delete(key)
          return json({ ok: true })
        }
        if (body.action !== 'approve') return json({ error: 'bad action' }, 400)
        const obj = await bucket.get(key)
        if (!obj) return json({ error: 'not found' }, 404)
        const to = 'approved/' + key.slice('pending/'.length)
        await bucket.put(to, obj.body, {
          httpMetadata: obj.httpMetadata,
          customMetadata: { ...obj.customMetadata, approved: new Date().toISOString() },
        })
        await bucket.delete(key)
        return json({ ok: true, key: to })
      },
    },
  },
})
