import { DurableObject, exports } from 'cloudflare:workers'
import { Agent, getAgentByName } from 'agents'
import { feedAt, type Feed as FeedView } from '../data/feed'
import type { NpcItem } from '../data/npc'
import { activeTokoh, isActiveTokoh } from '../data/personas'
import { tokoh, type Fact, type TokohId } from '../data/tokoh'
import { FeedStore, type Row } from './feed-store'
import { chatJson, type LlmResult } from './llm.server'
import { buildPrompt, factsFor, itemsFromReply, nextAwake, nextWake, openPhotos } from './npc'
import { hourInKL, moodAt } from './time'

interface NpcEnv {
  AI?: Ai
  AI_GATEWAY_ID?: string
  NPC_MODEL?: string
  NPC_DAILY_LLM_CAP?: string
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

export const tokohAgent = (id: TokohId) => getAgentByName(namespaces().Tokoh, id)

export type WakeOutcome =
  | { outcome: 'asleep' | 'paused' | 'capped' | 'rate-limited' }
  | { outcome: 'failed'; error: string }
  | { outcome: 'acted'; model: string; proposed: unknown; added: string[] }
export type WakeResult = WakeOutcome & { next: string }

const klDate = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(d)

function dailyCap(v: string | undefined): number {
  const n = Number(v)
  return v !== undefined && v.trim() !== '' && Number.isInteger(n) && n >= 0 ? n : 30
}

function fakeReply(self: TokohId, feed: FeedView): LlmResult {
  const others = openPhotos(feed).filter((p) => p.tokoh !== self)
  const unliked = others.find((p) => !p.likedBy.includes(self))
  const actions = [
    ...(unliked ? [{ type: 'like', post: unliked.id }] : []),
    ...(others[0] ? [{ type: 'comment', post: others[0].id, text: `Salam dari @${tokoh[self].handle}. (balasan ujian dev)` }] : []),
  ]
  return { ok: true, model: 'dev-fake', reply: { actions } }
}

export class Tokoh extends Agent<Cloudflare.Env> {
  private get tokohId(): TokohId {
    if (!isActiveTokoh(this.name)) throw new Error(`no active tokoh named ${this.name}`)
    return this.name
  }
  private get cfg(): NpcEnv {
    return this.env as unknown as NpcEnv
  }

  async ensureScheduled(): Promise<string> {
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
    const id = this.tokohId
    const now = new Date()
    if (!moodAt(tokoh[id], hourInKL(now)).active) return { outcome: 'asleep', next: await this.scheduleWake(nextAwake(id, now)) }
    let result: WakeOutcome
    try {
      result = await this.act(id, now)
    } catch (e) {
      result = { outcome: 'failed', error: e instanceof Error ? e.message : String(e) }
    }
    return { ...result, next: await this.scheduleWake(nextWake(id, now, Math.random())) }
  }

  private async act(id: TokohId, now: Date): Promise<WakeOutcome> {
    const feed = feedObject()
    if (await feed.isPaused()) return { outcome: 'paused' }
    if (!this.takeLlmCall(now)) return { outcome: 'capped' }
    const view = feedAt(now, await feed.list())
    const facts = factsFor(id)
    const llm = await this.ask(id, view, facts, now)
    if (!llm.ok && llm.error === 'rate-limited') return { outcome: 'rate-limited' }
    if (!llm.ok) return { outcome: 'failed', error: `${llm.error}: ${llm.detail}` }
    const items = itemsFromReply(llm.reply, { self: id, feed: view, facts, now, rand: Math.random })
    const added = items.length ? await feed.append(items) : []
    return { outcome: 'acted', model: llm.model, proposed: llm.reply, added }
  }

  private async ask(id: TokohId, view: FeedView, facts: Fact[], now: Date): Promise<LlmResult> {
    if (import.meta.env.DEV) return fakeReply(id, view)
    const { AI, AI_GATEWAY_ID, NPC_MODEL } = this.cfg
    if (!AI || !AI_GATEWAY_ID) return { ok: false, error: 'http', detail: 'AI binding or AI_GATEWAY_ID missing' }
    const { system, user } = buildPrompt(id, view, facts, now)
    return chatJson({ ai: AI, gatewayId: AI_GATEWAY_ID, model: NPC_MODEL || 'google/gemma-4-31b-it:free' }, system, user)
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
