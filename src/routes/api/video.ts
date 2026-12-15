import { createFileRoute } from '@tanstack/react-router'
import { cfEnv } from '../../lib/photos.server'
import { byteRange, reelKey } from '../../lib/video'

async function video({ request }: { request: Request }) {
  const key = reelKey(new URL(request.url).searchParams.get('file'))
  const bucket = cfEnv.UPLOADS
  if (!key || !bucket) return new Response(null, { status: 404 })

  const meta = await bucket.head(key)
  if (!meta) return new Response(null, { status: 404 })
  const headers = new Headers({
    'Content-Type': 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    ETag: meta.httpEtag,
  })
  const requested = request.headers.get('Range')
  const validator = request.headers.get('If-Range')
  let range: { offset: number; length: number } | undefined
  if (requested && request.method === 'GET' && (!validator || validator === meta.httpEtag)) {
    range = byteRange(requested, meta.size) ?? undefined
    if (!range) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${meta.size}` } })
    }
    headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${meta.size}`)
  }
  headers.set('Content-Length', String(range?.length ?? meta.size))
  if (request.method === 'HEAD') return new Response(null, { headers })
  const object = await bucket.get(key, { range })
  if (!object) return new Response(null, { status: 404 })
  return new Response(object.body, { status: range ? 206 : 200, headers })
}

export const Route = createFileRoute('/api/video')({
  server: { handlers: { GET: video, HEAD: video } },
})
