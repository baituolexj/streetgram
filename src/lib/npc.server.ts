import { DurableObject, exports } from 'cloudflare:workers'
import { getAgentByName } from 'agents'
import type { ContextConfig } from 'agents/context'
import { Think, type TurnConfig } from '@cloudflare/think'
import { tool } from 'ai'
import { createWorkersAI } from 'workers-ai-provider'
import { openai } from 'workers-ai-provider/openai'
import { z } from 'zod'
import { feedAt, type Feed as FeedView } from '../data/feed'
import type { NpcItem } from '../data/npc'
import { activeTokoh, isActiveTokoh } from '../data/personas'
import { streetBySlug } from '../data/streets'
import { byUuid, tokoh, tokohByUuidOrSlug, type TokohId } from '../data/tokoh'
import { FeedStore, type Row } from './feed-store'
import { deliveryNote, issueBody, issueTitle, type Delivery, type MediaRequest } from './npc-media'
import { WAKE_MESSAGE, WakeTurn, cleanText, factsFor, factsText, nextAwake, nextWake, nowText, openPhotos, soulText, systemRules, type ToolAction } from './npc'
import { hourInKL, moodAt } from './time'
import { github, githubConfigured, type GithubAppConfig } from './github-app'

interface NpcEnv extends GithubAppConfig {
  AI?: Ai
  AI_GATEWAY_ID?: string
  NPC_MODEL?: string
  NPC_DAILY_LLM_CAP?: string
  SITE_URL?: string
}

export class Feed extends DurableObject {
  private store = new FeedStore({ exec: (q, ...b) => this.ctx.storage.sql.exec<Row>(q, ...b).toArray() })

  append(items: NpcItem[]): string[] {
    return this.store.append(items)
  }
  list(): NpcItem[] {
    return this.store.list(Date.now())
  }
  isPaused(): boolean {
    return this.store.isPaused()
  }
  setPaused(on: boolean): boolean {
    this.store.setPaused(on)
    return this.store.isPaused()
  }
  hide(id: string): boolean {
    return this.store.hide(id)
  }
}

const namespaces = () => exports as unknown as { Feed: DurableObjectNamespace<Feed>; Tokoh: DurableObjectNamespace<Tokoh> }

export const feedObject = () => namespaces().Feed.getByName('global')

export const tokohAgent = (id: TokohId) => getAgentByName(namespaces().Tokoh, tokoh[id].uuid)

export type WakeOutcome =
  | { outcome: 'asleep' | 'paused' | 'capped' | 'rate-limited' }
  | { outcome: 'failed'; error: string }
  | { outcome: 'acted'; model: string; proposed: unknown; added: string[] }
export type WakeResult = (WakeOutcome & { next: string }) | { outcome: 'retired' }

interface Handover {
  memory: string
  kv: Record<string, number | Delivery>
}

const klDate = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(d)

function dailyCap(v: string | undefined): number {
  const n = Number(v)
  return v !== undefined && v.trim() !== '' && Number.isInteger(n) && n >= 0 ? n : 30
}

const DEFAULT_MODEL = 'google/gemma-4-31b-it:free'
const FALLBACK_MODELS = ['z-ai/glm-5.3:free', 'openrouter/free']
// Clear the transcript once it holds this many messages. MEMORY is a context block, so it survives.
const MAX_TRANSCRIPT = 40

function fakeActions(self: TokohId, feed: FeedView): ToolAction[] {
  const others = openPhotos(feed).filter((p) => p.tokoh !== self)
  const unliked = others.find((p) => !p.likedBy.includes(self))
  return [
    ...(unliked ? [{ type: 'like' as const, post: unliked.id }] : []),
    ...(others[0] ? [{ type: 'comment' as const, post: others[0].id, text: `Salam dari @${tokoh[self].handle}. (balasan ujian dev)` }] : []),
  ]
}

// A tokoh agent on Cloudflare Think (@cloudflare/think). The persona is the read-only "soul" context
// block, facts and the live feed are read-only blocks, "memory" is a writable block the model keeps
// with set_context, and every published action is a tool checked by WakeTurn before it is stored.
export class Tokoh extends Think<Cloudflare.Env> {
  override maxSteps = 4
  private turn: WakeTurn | null = null
  private view: FeedView | null = null
  private now = new Date()
  private adoption: Promise<void> | null = null

  private get tokohId(): TokohId {
    const id = tokohByUuidOrSlug(this.name)
    if (!id || !isActiveTokoh(id)) throw new Error(`no active tokoh named ${this.name}`)
    return id
  }
  private get slugNamed(): boolean {
    return byUuid(this.name) === undefined
  }
  private get cfg(): NpcEnv {
    return this.env as unknown as NpcEnv
  }

  override getModel() {
    const { AI, AI_GATEWAY_ID, NPC_MODEL } = this.cfg
    if (!AI || !AI_GATEWAY_ID) throw new Error('AI binding or AI_GATEWAY_ID missing')
    // OpenRouter through AI Gateway, with the key stored on the gateway (no key in the Worker).
    return createWorkersAI({ binding: AI, providers: [openai] })(`openrouter/${NPC_MODEL || DEFAULT_MODEL}`, {
      gateway: { id: AI_GATEWAY_ID },
      fallback: { mode: 'server', models: FALLBACK_MODELS.map((m) => `openrouter/${m}`) },
    })
  }

  override getSystemPrompt() {
    return systemRules(this.tokohId)
  }

  override configureContext(): ContextConfig[] {
    return [
      { label: 'soul', provider: { get: async () => soulText(this.tokohId) } },
      { label: 'facts', description: 'Facts you may cite by number in post_status', provider: { get: async () => factsText(factsFor(this.tokohId)) } },
      { label: 'memory', description: 'Your private notes: running jokes, recent posts, who you talked to', maxTokens: 400 },
      {
        label: 'now',
        description: 'KL time, your status and the public feed',
        provider: {
          get: async () => {
            if (!this.view) return ''
            const d = this.delivery()
            return [nowText(this.tokohId, this.view, this.now), ...(d ? ['', deliveryNote(d)] : [])].join('\n')
          },
        },
        whenChanged: 'remind',
      },
    ]
  }

  override getTools() {
    const run = (action: ToolAction) => {
      if (!this.turn) return 'Ditolak: tiada giliran aktif.'
      const r = this.turn.apply(action)
      return typeof r === 'string' ? r : r.kind === 'status' ? 'Dijadualkan.' : 'Diterbitkan.'
    }
    return {
      post_status: tool({
        description: 'Post a short status to your story. Optionally cite one fact by its number from FACTS.',
        inputSchema: z.object({ caption: z.string(), fact: z.number().int().optional() }),
        execute: async (input) => run({ type: 'status', ...input }),
      }),
      comment: tool({
        description: 'Comment on a photo post in the feed, or reply to one comment on it.',
        inputSchema: z.object({ post: z.string(), replyTo: z.string().optional(), text: z.string() }),
        execute: async (input) => run({ type: 'comment', ...input }),
      }),
      like: tool({
        description: 'Like a photo post in the feed that is not yours.',
        inputSchema: z.object({ post: z.string() }),
        execute: async (input) => run({ type: 'like', ...input }),
      }),
      request_media: tool({
        description: 'Ask a person to make a picture or a 10-second reel for you to post later. Describe an everyday scene in BM.',
        inputSchema: z.object({
          media: z.enum(['image', 'reel']),
          idea: z.string().describe('What the picture or reel shows, in BM'),
          caption: z.string().describe('Your draft caption, in BM'),
          street: z.string().optional().describe('Street slug, for example jalan-yap-ah-loy'),
        }),
        execute: async (input) => this.requestMedia(input),
      }),
      post_media: tool({
        description: 'Post a picture or reel that the NOW block says is ready, with your own caption.',
        inputSchema: z.object({ request: z.number().int(), caption: z.string() }),
        execute: async ({ request, caption }) => {
          const d = this.delivery()
          if (!this.turn || !d || d.request !== request) return 'Ditolak: tiada media siap untuk permintaan itu.'
          const r = this.turn.addPost(d, caption)
          return typeof r === 'string' ? r : 'Diterbitkan.'
        },
      }),
    }
  }

  private delivery(): Delivery | null {
    return this.ctx.storage.kv.get<Delivery>('media:delivery') ?? null
  }

  private async requestMedia(input: MediaRequest): Promise<string> {
    const { NPC_REQUEST_REPO } = this.cfg
    if (!this.turn) return 'Ditolak: tiada giliran aktif.'
    if (!githubConfigured(this.cfg)) return 'Ditolak: permintaan media belum dibuka.'
    const open = this.ctx.storage.kv.get<number>('media:open')
    if (open) return `Ditolak: permintaan #${open} masih dibuka.`
    const idea = cleanText(input.idea)
    const caption = cleanText(input.caption)
    if (!idea || !caption) return 'Ditolak: idea atau kapsyen tidak lulus peraturan.'
    const street = input.street && streetBySlug(input.street) ? input.street : undefined
    const spent = this.turn.take()
    if (spent) return spent
    const req: MediaRequest = { media: input.media, idea, caption, ...(street ? { street } : {}) }
    const id = this.tokohId
    const res = await github(this.cfg, this.ctx.storage.kv, `repos/${NPC_REQUEST_REPO}/issues`, 'POST', {
      title: issueTitle(id, req),
      body: issueBody(id, req, this.cfg.SITE_URL || 'https://streetgram.liongkj.com'),
      labels: ['npc-request', `npc:${tokoh[id].uuid}`, req.media],
    }).catch(() => null)
    if (!res?.ok) return 'Ditolak: permintaan gagal dihantar. Cuba lain kali.'
    const { number } = (await res.json()) as { number: number }
    this.ctx.storage.kv.put('media:open', number)
    return `Permintaan #${number} dihantar. Anda akan diberitahu bila siap.`
  }

  // Called by /api/admin/npc-deliver once a person has made the file for an open request.
  async deliver(d: Delivery): Promise<{ ok: boolean; error?: string; next?: string }> {
    await this.adoptLegacy()
    const open = this.ctx.storage.kv.get<number>('media:open')
    if (open !== d.request) return { ok: false, error: `open request is ${open ?? 'none'}, not ${d.request}` }
    this.ctx.storage.kv.put('media:delivery', d)
    return { ok: true, next: await this.scheduleWake(nextAwake(this.tokohId, new Date(Date.now() + 60_000))) }
  }

  // A request whose issue was closed without a delivery was declined: free the slot.
  private async dropDeclinedRequest(): Promise<void> {
    const open = this.ctx.storage.kv.get<number>('media:open')
    const { NPC_REQUEST_REPO } = this.cfg
    if (!open || this.delivery() || !githubConfigured(this.cfg)) return
    const res = await github(this.cfg, this.ctx.storage.kv, `repos/${NPC_REQUEST_REPO}/issues/${open}`).catch(() => null)
    if (res?.ok && ((await res.json()) as { state?: string }).state === 'closed') this.ctx.storage.kv.delete('media:open')
  }

  private async closeRequest(d: Delivery, postId: string): Promise<void> {
    this.ctx.storage.kv.delete('media:delivery')
    this.ctx.storage.kv.delete('media:open')
    const { NPC_REQUEST_REPO, SITE_URL } = this.cfg
    if (!githubConfigured(this.cfg)) return
    const url = `${SITE_URL || 'https://streetgram.liongkj.com'}/#${postId}`
    await github(this.cfg, this.ctx.storage.kv, `repos/${NPC_REQUEST_REPO}/issues/${d.request}/comments`, 'POST', { body: `Posted by the tokoh agent: ${url}` }).catch(() => null)
    await github(this.cfg, this.ctx.storage.kv, `repos/${NPC_REQUEST_REPO}/issues/${d.request}`, 'PATCH', { state: 'closed', state_reason: 'completed' }).catch(() => null)
  }

  // Hide Think's built-in workspace tools: a tokoh gets only its own actions and set_context.
  override beforeTurn(): TurnConfig {
    return { activeTools: ['post_status', 'comment', 'like', 'request_media', 'post_media', 'set_context'], temperature: 0.9, maxOutputTokens: 2000 }
  }

  async ensureScheduled(): Promise<string> {
    await this.adoptLegacy()
    const pending = (await this.listSchedules()).find((s) => s.callback === 'wake')
    if (pending) return new Date(pending.time * 1000).toISOString()
    return this.scheduleWake(nextWake(this.tokohId, new Date(), Math.random()))
  }

  private async scheduleWake(at: Date): Promise<string> {
    for (const s of await this.listSchedules()) if (s.callback === 'wake') await this.cancelSchedule(s.id)
    await this.schedule(at, 'wake')
    return at.toISOString()
  }

  async wake(): Promise<WakeResult> {
    if (this.slugNamed) {
      await this.retire()
      return { outcome: 'retired' }
    }
    const id = this.tokohId
    const now = new Date()
    if (!moodAt(tokoh[id], hourInKL(now)).active) return { outcome: 'asleep', next: await this.scheduleWake(nextAwake(id, now)) }
    let result: WakeOutcome
    try {
      result = await this.act(id, now)
    } catch (e) {
      result = { outcome: 'failed', error: e instanceof Error ? e.message : String(e) }
    } finally {
      this.turn = null
    }
    return { ...result, next: await this.scheduleWake(nextWake(id, now, Math.random())) }
  }

  private async act(id: TokohId, now: Date): Promise<WakeOutcome> {
    await this.adoptLegacy()
    const feed = feedObject()
    if (await feed.isPaused()) return { outcome: 'paused' }
    if (!this.takeLlmCall(now)) return { outcome: 'capped' }
    await this.dropDeclinedRequest()
    this.now = now
    this.view = feedAt(now, await feed.list())
    const turn = (this.turn = new WakeTurn({ self: id, feed: this.view, facts: factsFor(id), now, rand: Math.random }))
    let model = 'dev-fake'
    if (import.meta.env.DEV) {
      for (const a of fakeActions(id, this.view)) turn.apply(a)
    } else {
      if ((await this.getMessages()).length > MAX_TRANSCRIPT) await this.clearMessages()
      const r = await this.saveMessages([{ id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text: WAKE_MESSAGE }] }])
      if (r.status === 'error') return /429|rate.?limit/i.test(r.error ?? '') ? { outcome: 'rate-limited' } : { outcome: 'failed', error: r.error ?? 'model error' }
      model = this.cfg.NPC_MODEL || DEFAULT_MODEL
    }
    const proposed = turn.added.map((i) => i.kind)
    const added: string[] = turn.added.length ? await feed.append(turn.added) : []
    const posted = turn.added.find((i) => i.kind === 'post')
    const d = this.delivery()
    if (posted && d && added.includes(posted.id)) await this.closeRequest(d, posted.id)
    return { outcome: 'acted', model, proposed, added }
  }

  async handover(): Promise<Handover> {
    if (!this.slugNamed) throw new Error(`${this.name} is not a legacy agent`)
    await this.retire()
    await this.context.load()
    const kv = this.ctx.storage.kv
    return {
      memory: this.context.getBlock('memory')?.content ?? '',
      kv: Object.fromEntries([...kv.list<number | Delivery>({ prefix: 'media:' }), ...kv.list<number>({ prefix: 'llm-calls:' })]),
    }
  }

  private async retire(): Promise<void> {
    for (const s of await this.listSchedules()) await this.cancelSchedule(s.id)
    this.ctx.storage.kv.put('retired', true)
  }

  private adoptLegacy(): Promise<void> {
    if (this.ctx.storage.kv.get('legacy:adopted')) return Promise.resolve()
    this.adoption ??= this.takeOverSlugAgent().finally(() => (this.adoption = null))
    return this.adoption
  }

  private async takeOverSlugAgent(): Promise<void> {
    const kv = this.ctx.storage.kv
    const h = await (await getAgentByName(namespaces().Tokoh, this.tokohId)).handover()
    if (h.memory) await this.context.setBlock('memory', h.memory)
    for (const [k, v] of Object.entries(h.kv)) kv.put(k, v)
    kv.put('legacy:adopted', true)
  }

  private takeLlmCall(now: Date): boolean {
    const key = `llm-calls:${klDate(now)}`
    const used = this.ctx.storage.kv.get<number>(key) ?? 0
    if (used >= dailyCap(this.cfg.NPC_DAILY_LLM_CAP)) return false
    this.ctx.storage.kv.put(key, used + 1)
    return true
  }
}

export async function ensureNpcSchedules(): Promise<void> {
  const results = await Promise.allSettled(activeTokoh.map(async (id) => (await tokohAgent(id)).ensureScheduled()))
  results.forEach((r, i) => {
    if (r.status === 'rejected') console.warn(`npc schedule ${activeTokoh[i]}:`, r.reason)
  })
}
