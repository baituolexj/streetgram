import { tokoh, type TokohId } from '../data/tokoh'
import type { Delivery, Media } from './npc-media'
import { studioScene, type WorldSnapshot } from './world'

export interface StudioJob {
  request: number
  media: Media
  prompt: string
  alt: string
  attempts: number
  nextAt: number
  createdAt: number
}
export interface StudioEnv {
  AI?: Ai
  UPLOADS?: R2Bucket
  NPC_STUDIO_CAP?: string
  NPC_VIDEO_ENDPOINT?: string
  NPC_VIDEO_TOKEN?: string
}

export const studioCap = (v?: string) => {
  const n = Number(v ?? '0')
  return Number.isInteger(n) && n >= 0 && n <= 20 ? n : 0
}
export function makeStudioJob(media: Media, world: WorldSnapshot, now: number): StudioJob {
  const { prompt, alt } = studioScene(world)
  return { request: now, media, prompt, alt, attempts: 0, createdAt: now, nextAt: now }
}
export const studioKey = (id: TokohId, job: StudioJob) => `npc/${tokoh[id].uuid}/auto-${job.request}.${job.media === 'reel' ? 'mp4' : 'jpg'}`

// The external video renderer is an owner-configured HTTPS endpoint, never a model-supplied URL.
export function studioVideoAvailable(env: StudioEnv) {
  try {
    const url = new URL(env.NPC_VIDEO_ENDPOINT ?? '')
    return !!env.NPC_VIDEO_TOKEN && url.protocol === 'https:' && !url.username && !url.password
  } catch { return false }
}
const MAX_IMAGE = 8 * 1024 * 1024
const MAX_VIDEO = 20 * 1024 * 1024
function validJpeg(bytes: Uint8Array) {
  return bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[bytes.length - 2] === 255 && bytes[bytes.length - 1] === 217
}
function validMp4(bytes: Uint8Array) {
  return bytes.length >= 12 && new TextDecoder().decode(bytes.subarray(4, 8)) === 'ftyp'
}
async function boundedBody(response: Response, limit: number): Promise<Uint8Array> {
  const reader = response.body?.getReader()
  if (!reader) throw new Error('No media body')
  const chunks: Uint8Array[] = []
  let total = 0
  try {
    for (;;) {
      const r = await reader.read()
      if (r.done) break
      total += r.value.length
      if (total > limit) throw new Error('Media too large')
      chunks.push(r.value)
    }
  } finally { await reader.cancel().catch(() => {}) }
  const result = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.length }
  return result
}

export async function renderStudioJob(
  env: StudioEnv, id: TokohId, job: StudioJob, reserve: () => Promise<boolean>,
): Promise<Delivery | null> {
  const bucket = env.UPLOADS
  if (!bucket) throw new Error('R2 missing')
  const file = studioKey(id, job)
  const delivery = { request: job.request, media: job.media, file, alt: job.alt }
  // If a previous attempt uploaded successfully but crashed before delivering, reuse it.
  if (await bucket.head(file)) return delivery
  // Recovery does not consume another generation slot, even after the last attempt.
  if (!await reserve()) return null
  if (job.media === 'image') {
    if (!env.AI) throw new Error('AI binding missing')
    const response = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', { prompt: job.prompt, steps: 4 })
    if (!response || typeof response !== 'object' || !('image' in response) || typeof response.image !== 'string' || response.image.length > MAX_IMAGE * 1.4)
      throw new Error('Image response invalid')
    const raw = atob(response.image)
    const bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    if (bytes.length > MAX_IMAGE || !validJpeg(bytes)) throw new Error('Invalid JPEG')
    await bucket.put(file, bytes, { httpMetadata: { contentType: 'image/jpeg' } })
  } else {
    if (!studioVideoAvailable(env)) throw new Error('Video renderer missing')
    const response = await fetch(env.NPC_VIDEO_ENDPOINT!, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(90_000),
      headers: { authorization: 'Bearer ' + env.NPC_VIDEO_TOKEN, 'content-type': 'application/json', 'idempotency-key': tokoh[id].uuid + '/' + job.request },
      body: JSON.stringify({ prompt: job.prompt, durationSeconds: 10, aspectRatio: '9:16', audio: false }),
    })
    if (!response.ok || !response.headers.get('content-type')?.startsWith('video/mp4')) throw new Error('Video renderer failed')
    const bytes = await boundedBody(response, MAX_VIDEO)
    if (!validMp4(bytes)) throw new Error('Invalid MP4')
    await bucket.put(file, bytes, { httpMetadata: { contentType: 'video/mp4' } })
  }
  return delivery
}
