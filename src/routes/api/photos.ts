import { createFileRoute } from '@tanstack/react-router'
import { streetBySlug } from '../../data/streets'
import { cfEnv, isAdmin, json, list, validKey } from '../../lib/photos.server'

// GET /api/photos?street=<slug>   approved photos for a street (public)
// GET /api/photos?key=<key>       the image itself. Pending keys need the admin token.
export const Route = createFileRoute('/api/photos')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const bucket = cfEnv.UPLOADS
        if (!bucket) return json({ photos: [] })
        const url = new URL(request.url)
        const key = url.searchParams.get('key')
        if (key) {
          const ok = validKey(key, 'approved/') || (validKey(key, 'pending/') && isAdmin(request))
          if (!ok) return json({ error: 'not found' }, 404)
          const obj = await bucket.get(key)
          if (!obj) return json({ error: 'not found' }, 404)
          return new Response(obj.body, {
            headers: {
              'content-type': obj.httpMetadata?.contentType || 'application/octet-stream',
              'cache-control': key.startsWith('approved/') ? 'public, max-age=86400' : 'private, no-store',
              'x-content-type-options': 'nosniff',
            },
          })
        }
        const street = url.searchParams.get('street') || ''
        if (!streetBySlug(street)) return json({ error: 'unknown street' }, 400)
        const photos = await list(bucket, `approved/${street}/`)
        return json({ photos }, 200, { 'cache-control': 'public, max-age=300' })
      },
    },
  },
})
