import { createFileRoute } from '@tanstack/react-router'
import { npcMediaType } from '../../lib/npc-media'
import { cfEnv } from '../../lib/photos.server'
import { feedObject } from '../../lib/npc.server'
import { byteRange } from '../../lib/video'

async function media({ request }: { request: Request }) {
  const key = new URL(request.url).searchParams.get('key') ?? ''
  const type = npcMediaType(key)
  const bucket = cfEnv.UPLOADS
  if (!type || !bucket) return new Response(null, { status: 404 })

  const automatic = key.includes('/auto-')
  if (automatic && !(await feedObject().hasVisibleMedia(key))) return new Response(null, { status: 404 })
  const meta = await bucket.head(key)
  if (!meta) return new Response(null, { status: 404 })
  const headers = new Headers({
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': automatic ? 'public, max-age=60' : 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    ETag: meta.httpEtag,
  })
  const requested = request.headers.get('Range')
  let range: { offset: number; length: number } | undefined
  if (requested && request.method === 'GET') {
    range = byteRange(requested, meta.size) ?? undefined
    if (!range) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${meta.size}` } })
    headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${meta.size}`)
  }
  headers.set('Content-Length', String(range?.length ?? meta.size))
  if (request.method === 'HEAD') return new Response(null, { headers })
  const object = await bucket.get(key, { range })
  if (!object) return new Response(null, { status: 404 })
  return new Response(object.body, { status: range ? 206 : 200, headers })
}

export const Route = createFileRoute('/api/npc-media')({
  server: { handlers: { GET: media, HEAD: media } },
})
