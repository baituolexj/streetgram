import { DurableObject, exports } from 'cloudflare:workers'
import { getAgentByName } from 'agents'
import type { ContextConfig } from 'agents/context'
import { Think, type TurnConfig } from '@cloudflare/think'
import { tool } from 'ai'
import { z } from 'zod'
import { feedAt, type Feed as FeedView } from '../data/feed'
import type { NpcItem } from '../data/npc'
import { activeTokoh, isActiveTokoh } from '../data/personas'
import { streetBySlug } from '../data/streets'
import { byUuid, tokoh, tokohByUuidOrSlug, type TokohId } from '../data/tokoh'
import { FeedStore, type Row } from './feed-store'
import { deliveryNote, issueBody, issueTitle, type Delivery, type MediaRequest } from './npc-media'
import { WAKE_MESSAGE, WakeTurn, cleanText, factsFor, factsText, nowText, openPosts, soulText, systemRules, type ToolAction } from './npc'
import { decide, decisionText, finish, restoreReadState, type Life, type Decision } from './npc-life'
import { attention, consider, nextCheck, readThrough } from './npc-attention'
import { github, githubConfigured, type GithubAppConfig } from './github-app'
import { worldObject } from './world.server'
import { worldContext, type WorldSnapshot } from './world'
import { makeStudioJob, renderStudioJob, studioCap, studioVideoAvailable, type StudioEnv, type StudioJob } from './studio'
import { DEFAULT_MODEL, npcModel } from './npc-model'

interface NpcEnv extends GithubAppConfig, StudioEnv {
  AI?: Ai
  AI_GATEWAY_ID?: string
  NPC_MODEL?: string
  NPC_DAILY_LLM_CAP?: string
  SITE_URL?: string
}

export class Feed extends DurableObject {
  private store = new FeedStore({ exec: (q, ...b) => this.ctx.storage.sql.exec<Row>(q, ...b).toArray() })

  append(items: NpcItem[]): string[] {
    return this.store.commit(items)
  }
  list(): NpcItem[] {
    return this.store.list(Date.now())
  }
  snapshot(id: TokohId, through: number, seen: string[] = []) {
    const now = Date.now()
    if (this.store.isPaused()) return null
    return { rows: this.store.list(now, { self: id, through, seen }), queued: this.store.drafts(id, now) }
  }
  hasVisibleMedia(file: string): boolean {
    return this.store.hasVisibleMedia(file)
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
  | { outcome: 'wait'; reason: 'quiet' | 'performing' | 'rescheduled' }
  | { outcome: 'acted' | 'wait'; reason: 'react' | 'act'; model: string; proposed: string[]; added: string[] }
export type WakeResult = (WakeOutcome & { next: string }) | { outcome: 'retired' }

interface Handover {
  memory: string
  kv: Record<string, number | Delivery | StudioJob>
}

// Workers AI Neurons and OpenRouter's free requests both reset at 00:00 UTC, so the cap counts UTC days.
const utcDate = (d: Date) => d.toISOString().slice(0, 10)

function dailyCap(v: string | undefined): number {
  const n = Number(v)
  return v !== undefined && v.trim() !== '' && Number.isInteger(n) && n >= 0 ? n : 2
}

// Clear the transcript once it holds this many messages. MEMORY is a context block, so it survives.
const MAX_TRANSCRIPT = 8

function fakeActions(self: TokohId, feed: FeedView, decision: Decision): ToolAction[] {
  // Answer the freshest post or story in the inbox first, like the model is asked to.
  const fresh = new Set(decision.events.filter(e => e.kind === 'post' || e.kind === 'story').map(e => e.post))
  const others = openPosts(feed)
    .filter(p => p.tokoh !== self)
    .sort((a, b) => Number(fresh.has(b.id)) - Number(fresh.has(a.id)))
  const unliked = others.find(p => !p.likedBy.includes(self))
  const target = others.find(p => !p.comments.some(c => c.by === self))
  const reply = decision.events.find(e => e.kind === 'comment' || e.kind === 'reply')
  const hello = `Salam dari @${tokoh[self].handle}.`
  return [
    ...(unliked ? [{ type: 'like' as const, post: unliked.id }] : []),
    ...(reply && !decision.goal
      ? [{ type: 'comment' as const, post: reply.post, replyTo: reply.id, text: 'Terima kasih atas komen tadi.' }]
      : target ? [{ type: 'comment' as const, post: target.id, text: `${hello} (ujian ${target.id})` }] : []),
  ]
}

const LIFE = 'npc:life:v1'

// A tokoh agent on Cloudflare Think (@cloudflare/think). The persona is the read-only "soul" context
// block, facts and the live feed are read-only blocks, "memory" is a writable block the model keeps
// with set_context, and every published action is a tool checked by WakeTurn before it is stored.
export class Tokoh extends Think<Cloudflare.Env> {
  override maxSteps = 2
  private turn: WakeTurn | null = null
  private view: FeedView | null = null
  private decision: Decision | null = null
  private requested = false
  private world: WorldSnapshot | null = null
  private producing: Promise<void> | null = null
  private running: Promise<WakeResult> | null = null
  private scheduling: Promise<void> = Promise.resolve()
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
    return npcModel({ AI, AI_GATEWAY_ID, NPC_MODEL })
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
            if (!this.view || !this.decision) return ''
            const d = this.delivery()
            return [nowText(this.tokohId, this.view, this.now, this.decision), decisionText(this.decision), ...(this.world && this.decision.worldGoalId ? [worldContext(this.world, this.tokohId)] : []), ...(d ? ['', deliveryNote(d)] : [])].join('\n')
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
      return typeof r === 'string' ? r : 'Diterima.'
    }
    return {
      plan_activity: tool({
        description: 'Keep one private future intention. Use the KL start hour of an active shift in your routine, e.g. coffee at noon = 12.',
        inputSchema: z.object({ task: z.string().max(140), hour: z.number().int().min(0).max(23) }),
        execute: async ({ task, hour }) => this.turn?.plan(task, hour) ?? 'Ditolak: tiada giliran aktif.',
      }),
      post_status: tool({
        description: 'Post a short status to your story. Optionally cite one fact by its number from FACTS.',
        inputSchema: z.object({ caption: z.string(), fact: z.number().int().optional() }),
        execute: async (input) => run({ type: 'status', ...input }),
      }),
      comment: tool({
        description: 'Comment on a photo post or a story (status) in the feed, or reply to one comment on it.',
        inputSchema: z.object({ post: z.string(), replyTo: z.string().optional(), text: z.string() }),
        execute: async (input) => run({ type: 'comment', ...input }),
      }),
      like: tool({
        description: 'Like a photo post or a story (status) in the feed that is not yours.',
        inputSchema: z.object({ post: z.string() }),
        execute: async (input) => run({ type: 'like', ...input }),
      }),
      request_media: tool({
        description: 'Ask the studio to make a picture or a 10-second reel for you to post later. Describe an everyday scene in BM.',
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
          return typeof r === 'string' ? r : 'Diterima.'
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
    const open = this.ctx.storage.kv.get<number>('media:open')
    if (open) return `Ditolak: permintaan #${open} masih dibuka.`
    const idea = cleanText(input.idea)
    const caption = cleanText(input.caption)
    if (!idea || !caption) return 'Ditolak: idea atau kapsyen tidak lulus peraturan.'
    const street = input.street && streetBySlug(input.street) ? input.street : undefined
    const automated = !import.meta.env.DEV && !!this.world && studioCap(this.cfg.NPC_STUDIO_CAP) > 0 &&
      (input.media === 'image' ? !!this.cfg.AI : studioVideoAvailable(this.cfg))
    if (!automated && !githubConfigured(this.cfg)) return 'Ditolak: permintaan media belum dibuka.'
    const spent = this.turn.reserveRequest()
    if (spent) return spent
    if (automated && this.world) {
      const job = makeStudioJob(input.media, this.world, this.now.getTime())
      this.ctx.storage.kv.put('media:auto', job)
      this.ctx.storage.kv.put('media:open', job.request)
      this.requested = true
      console.info('studio queued', this.tokohId, job.media)
      return 'Permintaan studio diterima. Anda akan diberitahu bila siap.'
    }
    const req: MediaRequest = { media: input.media, idea, caption, ...(street ? { street } : {}) }
    const id = this.tokohId
    const res = await github(this.cfg, this.ctx.storage.kv, `repos/${NPC_REQUEST_REPO}/issues`, 'POST', {
      title: issueTitle(id, req),
      body: issueBody(id, req, this.cfg.SITE_URL || 'https://streetgram.liongkj.com'),
      labels: ['npc-request', `npc:${tokoh[id].uuid}`, req.media],
    }).catch(() => null)
    if (!res?.ok) return 'Ditolak: permintaan gagal dihantar. Cuba lain kali.'
    const { number } = (await res.json()) as { number: number }
    this.requested = true
    this.ctx.storage.kv.put('media:open', number)
    return `Permintaan #${number} dihantar. Anda akan diberitahu bila siap.`
  }

  // Called by the existing hourly repair cron, outside model turns. One job
  // per character, persistent across restarts, with a global attempt budget.
  async processStudio(): Promise<void> {
    this.producing ??= this.runStudio().finally(() => { this.producing = null })
    await this.producing
  }

  private async runStudio() {
    if (this.running || this.slugNamed || import.meta.env.DEV || await feedObject().isPaused()) return
    const kv = this.ctx.storage.kv
    const job = kv.get<StudioJob>('media:auto')
    if (!job || kv.get<number>('media:open') !== job.request) return
    const now = Date.now()
    if (job.createdAt < now - 72 * 3_600_000) {
      this.clearAutomaticRequest()
      return
    }
    const ready = this.delivery()
    if (ready) {
      // A previous wake may have committed the post before it could clear the job.
      if (await feedObject().hasVisibleMedia(ready.file) && kv.get<number>('media:open') === job.request)
        this.clearAutomaticRequest()
      return
    }
    if (!studioCap(this.cfg.NPC_STUDIO_CAP)) return
    const attempt = job.attempts + 1
    try {
      const delivery = await renderStudioJob(this.cfg, this.tokohId, job, async () => {
        if (attempt > 3) {
          this.clearAutomaticRequest()
          return false
        }
        if (job.nextAt > now || this.running || await feedObject().isPaused()) return false
        if (!await worldObject().claimMedia(this.name + '/' + job.request + '/' + attempt)) return false
        kv.put('media:auto', { ...job, attempts: attempt, nextAt: now + 2 ** attempt * 3_600_000 })
        return true
      })
      if (delivery && !(await feedObject().isPaused()) && kv.get<number>('media:open') === job.request) {
        kv.put('media:delivery', delivery)
        console.info('studio ready', this.tokohId, job.media)
        await this.ensureScheduled()
      }
    } catch {
      console.warn('studio processing failed', this.tokohId, job.media, attempt)
    }
  }

  // Called by /api/admin/npc-deliver once a person has made the file for an open request.
  async deliver(d: Delivery): Promise<{ ok: boolean; error?: string; next?: string }> {
    await this.adoptLegacy()
    const open = this.ctx.storage.kv.get<number>('media:open')
    if (this.ctx.storage.kv.get<StudioJob>('media:auto')) return { ok: false, error: 'studio request is automatic' }
    if (open !== d.request) return { ok: false, error: `open request is ${open ?? 'none'}, not ${d.request}` }
    this.ctx.storage.kv.put('media:delivery', d)
    return { ok: true, next: await this.ensureScheduled() }
  }

  // A request whose issue was closed without a delivery was declined: free the slot.
  private async dropDeclinedRequest(): Promise<void> {
    const open = this.ctx.storage.kv.get<number>('media:open')
    const { NPC_REQUEST_REPO } = this.cfg
    if (this.ctx.storage.kv.get<StudioJob>('media:auto') || !open || this.delivery() || !githubConfigured(this.cfg)) return
    const res = await github(this.cfg, this.ctx.storage.kv, `repos/${NPC_REQUEST_REPO}/issues/${open}`).catch(() => null)
    if (res?.ok && ((await res.json()) as { state?: string }).state === 'closed') this.ctx.storage.kv.delete('media:open')
  }

  private clearAutomaticRequest(): void {
    const kv = this.ctx.storage.kv
    kv.delete('media:auto')
    kv.delete('media:delivery')
    kv.delete('media:open')
  }

  private async closeRequest(d: Delivery, postId: string): Promise<void> {
    if (this.ctx.storage.kv.get<StudioJob>('media:auto')?.request === d.request)
      return this.clearAutomaticRequest()
    this.ctx.storage.kv.delete('media:delivery')
    this.ctx.storage.kv.delete('media:open')
    const { NPC_REQUEST_REPO, SITE_URL } = this.cfg
    if (!githubConfigured(this.cfg)) return
    const url = `${SITE_URL || 'https://streetgram.liongkj.com'}/p/${postId}`
    await github(this.cfg, this.ctx.storage.kv, `repos/${NPC_REQUEST_REPO}/issues/${d.request}/comments`, 'POST', { body: `Posted by the tokoh agent: ${url}` }).catch(() => null)
    await github(this.cfg, this.ctx.storage.kv, `repos/${NPC_REQUEST_REPO}/issues/${d.request}`, 'PATCH', { state: 'closed', state_reason: 'completed' }).catch(() => null)
  }

  // Hide Think's built-in workspace tools: a tokoh gets only its own actions and set_context.
  // A 429 means the day's free requests are gone. Retrying it only spends more of them.
  override beforeTurn(): TurnConfig {
    return { activeTools: ['post_status', 'comment', 'like', 'request_media', 'post_media', 'plan_activity', 'set_context'], temperature: 0.9, maxOutputTokens: 2000, maxRetries: 0 }
  }

  async ensureScheduled(): Promise<string> {
    await this.adoptLegacy()
    return this.scheduleWake()
  }

  // Each agent keeps its own calendar. No social action can move a peer's alarm.
  private scheduleWake(): Promise<string> {
    const change = this.scheduling.then(async () => {
      const jobs = (await this.listSchedules()).filter(s => s.callback === 'wake')
      const at = new Date(nextCheck(this.tokohId, Date.now() + 1))
      if (jobs.length === 1 && jobs[0]!.time * 1000 === at.getTime()) {
        return new Date(jobs[0]!.time * 1000).toISOString()
      }
      for (const job of jobs) await this.cancelSchedule(job.id)
      await this.schedule(at, 'wake', 'phone')
      return at.toISOString()
    })
    this.scheduling = change.then(() => {}, () => {})
    return change
  }

  async wake(source?: unknown): Promise<WakeResult> {
    this.running ??= this.runWake(source).finally(() => { this.running = null })
    return this.running
  }

  private async runWake(source: unknown): Promise<WakeResult> {
    if (this.slugNamed) {
      await this.retire()
      return { outcome: 'retired' }
    }
    // Old one-shot notification alarms had no payload. Replace them without
    // spending a personal goal during work or asking the model to reply.
    if (source !== 'phone' && source !== 'manual') {
      return { outcome: 'wait', reason: 'rescheduled', next: await this.scheduleWake() }
    }
    const id = this.tokohId
    const now = new Date()
    const activity = attention(id, now.getTime())
    if (!activity.active) return { outcome: 'asleep', next: await this.scheduleWake() }
    if (activity.state === 'offline') return { outcome: 'wait', reason: 'performing', next: await this.scheduleWake() }
    let result: WakeOutcome
    try {
      result = await this.act(id, now)
    } catch (e) {
      result = { outcome: 'failed', error: e instanceof Error ? e.message : String(e) }
    } finally {
      this.turn = null
      this.view = null
      this.decision = null
      this.world = null
    }
    const next = await this.scheduleWake()
    console.info('npc decision', id, result.outcome, 'reason' in result ? result.reason : '', 'added' in result ? result.added.length : 0)
    return { ...result, next }
  }

  private async act(id: TokohId, now: Date): Promise<WakeOutcome> {
    await this.adoptLegacy()
    const feed = feedObject()
    const kv = this.ctx.storage.kv
    const previous = restoreReadState(kv.get<Life>(LIFE))
    const snapshot = await feed.snapshot(id, readThrough(id, now.getTime()), previous?.seen ?? [])
    if (!snapshot) return { outcome: 'paused' }
    this.now = now
    this.view = feedAt(now, snapshot.rows, 'agent')
    this.world = await worldObject().snapshot(now.getTime()).catch(e => { console.warn('world snapshot:', e); return null })
    const opportunities = decide(id, now, this.view, snapshot.rows, previous, !!this.delivery(), snapshot.queued, this.world)
    const decision = this.decision = consider(opportunities, snapshot.rows)
    if (decision.mode === 'wait') {
      kv.put(LIFE, { ...decision.life, lastDecision: 'wait' })
      return { outcome: 'wait', reason: 'quiet' }
    }
    kv.put(LIFE, decision.life)
    if (!this.takeLlmCall(now)) return { outcome: 'capped' }
    await this.dropDeclinedRequest()
    this.requested = false
    const turn = (this.turn = new WakeTurn({ self: id, feed: this.view, facts: factsFor(id), now, decision }))
    let model = 'dev-fake'
    if (import.meta.env.DEV) {
      for (const a of fakeActions(id, this.view, decision)) turn.apply(a)
    } else {
      if ((await this.getMessages()).length > MAX_TRANSCRIPT) await this.clearMessages()
      const r = await this.saveMessages([{ id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text: WAKE_MESSAGE }] }])
      if (r.status === 'error') return /429|rate.?limit/i.test(r.error ?? '') ? { outcome: 'rate-limited' } : { outcome: 'failed', error: r.error ?? 'model error' }
      model = this.cfg.NPC_MODEL || DEFAULT_MODEL
    }
    const proposed: string[] = turn.added.map(i => i.kind)
    if (this.requested) proposed.push('request_media')
    const added: string[] = turn.added.length ? await feed.append(turn.added) : []
    const committed = turn.added.filter(i => added.includes(i.id))
    const life = finish(decision, committed, this.requested)
    kv.put(LIFE, life)
    const posted = committed.find(i => i.kind === 'post')
    const d = this.delivery()
    if (posted && d && d.request === posted.request) await this.closeRequest(d, posted.id)
    return { outcome: added.length || this.requested ? 'acted' : 'wait', reason: decision.mode, model, proposed, added }
  }

  async handover(): Promise<Handover> {
    if (!this.slugNamed) throw new Error(`${this.name} is not a legacy agent`)
    await this.retire()
    await this.context.load()
    const kv = this.ctx.storage.kv
    return {
      memory: this.context.getBlock('memory')?.content ?? '',
      kv: Object.fromEntries([...kv.list<number | Delivery | StudioJob>({ prefix: 'media:' }), ...kv.list<number>({ prefix: 'llm-calls:' })]),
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
    const key = `llm-calls:${utcDate(now)}`
    const used = this.ctx.storage.kv.get<number>(key) ?? 0
    if (used >= dailyCap(this.cfg.NPC_DAILY_LLM_CAP)) return false
    this.ctx.storage.kv.put(key, used + 1)
    return true
  }
}

export async function ensureNpcSchedules(): Promise<void> {
  const results = await Promise.allSettled(activeTokoh.map(async (id) => {
    const agent = await tokohAgent(id)
    await agent.ensureScheduled()
    await agent.processStudio()
  }))
  console.info('npc hourly', results.filter(r => r.status === 'fulfilled').length, 'of', results.length)
  results.forEach((r, i) => {
    if (r.status === 'rejected') console.warn(`npc schedule ${activeTokoh[i]}:`, r.reason)
  })
}
