import { createFileRoute } from '@tanstack/react-router'
import { streetBySlug } from '../../data/streets'
import { cfEnv, isAdmin, json, list, validKey } from '../../lib/photos.server'
import { waitUntil } from 'cloudflare:workers'
import { pickFormat, snapWidth } from '../../lib/images'

// GET /api/photos?street=<slug>   approved photos for a street (public)
// GET /api/photos?key=<key>       the image itself. Pending keys need the admin token.
// GET /api/photos?key=<key>&w=640 approved image resized by Cloudflare Images (AVIF/WebP).
//                                 Falls back to the original when IMAGES is not bound or fails.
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
          const w = key.startsWith('approved/') ? snapWidth(url.searchParams.get('w')) : null
          const images = cfEnv.IMAGES
          const format = pickFormat(request.headers.get('accept'))
          // Images binding output is not cached by Cloudflare, so without this every request
          // re-transforms. Approved keys are never overwritten or removed, so a copy never goes stale.
          // The key names the format, which is why the stored copy needs no Vary: Accept.
          const cacheKey = w && images ? new Request(`${url.origin}/api/photos?key=${encodeURIComponent(key)}&w=${w}&f=${format}`) : null
          const resized = cacheKey ? await caches.open('resized-photos') : null
          if (cacheKey && resized) {
            const hit = await resized.match(cacheKey)
            if (hit) {
              const res = new Response(hit.body, hit)
              res.headers.set('vary', 'Accept')
              return res
            }
          }
          const obj = await bucket.get(key)
          if (!obj) return json({ error: 'not found' }, 404)
          if (cacheKey && resized && w && images) {
            try {
              const out = await images.input(obj.body).transform({ width: w, fit: 'scale-down' }).output({ format, quality: 80 })
              const [body, copy] = out.image().tee()
              const headers = {
                'content-type': out.contentType(),
                'cache-control': 'public, max-age=604800',
                'x-content-type-options': 'nosniff',
              }
              waitUntil(resized.put(cacheKey, new Response(copy, { headers })))
              return new Response(body, { headers: { ...headers, vary: 'Accept' } })
            } catch {
              // The body stream was used up by the failed transform: read the original again.
              const again = await bucket.get(key)
              if (!again) return json({ error: 'not found' }, 404)
              return new Response(again.body, {
                headers: {
                  'content-type': again.httpMetadata?.contentType || 'application/octet-stream',
                  'cache-control': 'public, max-age=3600',
                  'x-content-type-options': 'nosniff',
                },
              })
            }
          }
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
        // no-cache: a photo approved a minute ago must show on the next load, not after a stale copy expires.
        return json({ photos }, 200, { 'cache-control': 'no-cache' })
      },
    },
  },
})
