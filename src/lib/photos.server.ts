// Server-only helpers for crowdsourced street photos in R2.
// pending/<street>/<id>.<ext>   waiting for review, never public
// approved/<street>/<id>.<ext>  shown on the street page with credit
import { env } from 'cloudflare:workers'

export interface PhotoMeta {
  key: string
  street: string
  year: string
  credit: string
  licence: string
  received: string
}

type Env = {
  UPLOADS?: R2Bucket
  IMAGES?: ImagesBinding
  UPLOAD_LIMITER?: { limit: (opts: { key: string }) => Promise<{ success: boolean }> }
  ADMIN_TOKEN?: string
  TURNSTILE_SECRET?: string
  YT_CHANNEL_ID?: string
}
export const cfEnv = env as unknown as Env

export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } })
}

export function isAdmin(req: Request): boolean {
  const t = cfEnv.ADMIN_TOKEN
  if (!t) return false
  const h = req.headers.get('authorization') || ''
  const given = h.startsWith('Bearer ') ? h.slice(7) : ''
  if (given.length !== t.length) return false
  let diff = 0
  for (let i = 0; i < t.length; i++) diff |= t.charCodeAt(i) ^ given.charCodeAt(i)
  return diff === 0
}

export { validKey } from './upload'

export async function list(bucket: R2Bucket, prefix: string): Promise<PhotoMeta[]> {
  const out: PhotoMeta[] = []
  let cursor: string | undefined
  do {
    const r = await bucket.list({ prefix, cursor, include: ['customMetadata'] })
    for (const o of r.objects) {
      const m = o.customMetadata || {}
      out.push({
        key: o.key,
        street: m.street || '',
        year: m.year || '',
        credit: m.credit || '',
        licence: m.licence || '',
        received: m.received || o.uploaded.toISOString(),
      })
    }
    cursor = r.truncated ? r.cursor : undefined
  } while (cursor)
  return out.sort((a, b) => b.received.localeCompare(a.received))
}

// Cloudflare Turnstile. Only enforced when TURNSTILE_SECRET is set.
export async function turnstileOk(token: string | null, ip: string | null): Promise<boolean> {
  const secret = cfEnv.TURNSTILE_SECRET
  if (!secret) return true
  if (!token) return false
  const body = new FormData()
  body.set('secret', secret)
  body.set('response', token)
  if (ip) body.set('remoteip', ip)
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body })
  const j = (await r.json().catch(() => ({}))) as { success?: boolean }
  return j.success === true
}
