import { env } from 'cloudflare:workers'
import { ask, managed, questionLimit } from './ask'
import type { TanyaBudget } from './budget.server'
import { quota, reserve, type Usage } from './quota'

interface PilotEnv {
  TANYA_DAILY_CAP?: string
  TANYA_SEARCH?: AiSearchInstance
  TANYA_BUDGET?: DurableObjectNamespace<TanyaBudget>
  TANYA_VISITOR_SECRET?: string
  TANYA_PRIVACY_AND_FREE_USAGE_VERIFIED?: string
  AI?: Ai
}

const reply = (body: unknown, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' },
})

async function readQuestion(request: Request) {
  const reader = request.body?.getReader()
  if (!reader || Number(request.headers.get('content-length')) > 1024) return
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let body = ''
  let size = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.length
    if (size > 1024) { await reader.cancel(); return }
    body += decoder.decode(value, { stream: true })
  }
  const parsed: unknown = JSON.parse(body + decoder.decode())
  if (parsed && typeof parsed === 'object' && 'question' in parsed && typeof parsed.question === 'string' &&
      parsed.question.trim() && parsed.question.length <= questionLimit) return parsed.question
}

async function visitorKey(ip: string, secret: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const tag = await crypto.subtle.sign('HMAC', key, encoder.encode(new Date().toISOString().slice(0, 10) + ':' + ip))
  return Array.from(new Uint8Array(tag), byte => byte.toString(16).padStart(2, '0')).join('')
}

let demoUsage: Usage | undefined

export async function tanyaRequest(request: Request) {
  const mode = import.meta.env.VITE_TANYA_PREVIEW
  const url = new URL(request.url)
  if (!import.meta.env.DEV || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
      !['fixtures', 'managed'].includes(mode)) return reply(null, 404)
  if (url.search || request.headers.get('origin') !== url.origin ||
      request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(null, 403)
  try {
    const question = await readQuestion(request)
    if (!question) return reply(null, 400)
    if (mode === 'fixtures') {
      const { fixture } = await import('./fixtures')
      return reply(await ask(question, fixture, async () => {
        const next = reserve(demoUsage, '0'.repeat(64), 20, Date.now())
        if (!next) return false
        demoUsage = next
        return true
      }))
    }
    const cfg = env as unknown as PilotEnv
    const ip = request.headers.get('CF-Connecting-IP')
    if (!quota(cfg.TANYA_DAILY_CAP) || !ip || !cfg.AI || !cfg.TANYA_SEARCH || !cfg.TANYA_BUDGET ||
        !cfg.TANYA_VISITOR_SECRET || cfg.TANYA_PRIVACY_AND_FREE_USAGE_VERIFIED !== 'yes') return reply(null, 404)
    const visitor = await visitorKey(ip, cfg.TANYA_VISITOR_SECRET)
    const budget = cfg.TANYA_BUDGET.getByName('ramlee')
    return reply(await ask(question, managed(cfg.TANYA_SEARCH, cfg.AI), () => budget.claim(visitor)))
  } catch {
    // Never serialize or log the request, provider errors or the reply.
    return reply(null, 400)
  }
}
