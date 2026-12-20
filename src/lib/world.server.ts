import { DurableObject, exports } from 'cloudflare:workers'
import type { NpcItem } from '../data/npc'
import { tokoh } from '../data/tokoh'
import { activeTokoh } from '../data/personas'
import { mergeCatalog, parseCatalogSupplements, parseResearchCandidates, seedCatalog, type CatalogSupplement, type ResearchCandidate } from './catalog'
import { studioCap } from './studio'
import { planWeek, weekOf, worldAt, type WorldArc } from './world'

const RESEARCH_KEY = 'config/research-candidates.json'
const HISTORY_KEY = 'config/history-catalog.json'
interface WorldEnv { NPC_STUDIO_CAP?: string; UPLOADS?: R2Bucket; SOCIAL_WEBHOOK_URL?: string; SOCIAL_WEBHOOK_TOKEN?: string }
interface SocialAttempt { attempts: number; nextAt: number; sent: boolean }
interface Budget { day: string; claimed: string[] }

// A single small durable coordinator. It owns plans, not character memories or
// public feed rows. All methods that mutate the budget are synchronous.
export class World extends DurableObject {
  private socialRun: Promise<void> | null = null
  async distribute(items: NpcItem[]) {
    const cfg = this.env as WorldEnv
    // Destination and credentials are owner configuration, not caller input.
    if (!cfg.SOCIAL_WEBHOOK_URL || !cfg.SOCIAL_WEBHOOK_TOKEN) return
    const url = new URL(cfg.SOCIAL_WEBHOOK_URL)
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid social publisher URL')
    this.socialRun ??= this.sendSocial(items, url.href, cfg.SOCIAL_WEBHOOK_TOKEN).finally(() => { this.socialRun = null })
    await this.socialRun
  }
  private async sendSocial(items: NpcItem[], url: string, token: string) {
    const kv = this.ctx.storage.kv
    const now = Date.now()
    const day = new Date(now).toISOString().slice(0, 10)
    const base = 'social:day:' + day
    // Only newly published media, not a backlog of historical posts.
    let sentToday = kv.get<number>(base) ?? 0
    for (const item of items) {
      if (sentToday >= 3) break
      if (item.kind !== 'post' || !item.file.includes('/auto-') || item.publishAt < now - 3 * 86_400_000) continue
      const key = 'social:item:' + item.id
      const old = kv.get<SocialAttempt>(key)
      if (old?.sent || (old?.attempts ?? 0) >= 3 || (old?.nextAt ?? 0) > now) continue
      const attempts = (old?.attempts ?? 0) + 1
      // Reserve before outbound I/O, retries are bounded. Receiver must dedupe.
      kv.put(base, ++sentToday)
      kv.put(key, { attempts, sent: false, nextAt: now + 2 ** attempts * 3_600_000 })
      try {
        const r = await fetch(url, {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20_000),
          headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json', 'idempotency-key': 'streetgram/' + item.id },
          body: JSON.stringify({ id: item.id, account: tokoh[item.tokoh].handle, label: 'AI · Fiksyen',
            caption: 'AI · Fiksyen — ' + item.caption, permalink: 'https://streetgram.liongkj.com/p/' + encodeURIComponent(item.id),
            mediaUrl: 'https://streetgram.liongkj.com/api/npc-media?key=' + encodeURIComponent(item.file), media: item.media, alt: item.alt }),
        })
        if (r.ok) kv.put(key, { attempts, sent: true, nextAt: 0 })
        else console.warn('social handoff rejected', item.id, r.status)
      } catch { console.warn('social handoff failed', item.id) }
    }
  }

  snapshot(now = Date.now()) {
    const kv = this.ctx.storage.kv
    const plan = kv.get<WorldArc>('world:arc')
    const arc = plan?.startDay === weekOf(now).startDay ? plan : planWeek(now, activeTokoh)
    if (arc && (!plan || plan.startDay < arc.startDay)) kv.put('world:arc', arc)
    return worldAt(now, activeTokoh, arc)
  }

  catalog() {
    const seed = seedCatalog()
    const candidates = this.ctx.storage.kv.get<ResearchCandidate[]>('world:research') ?? []
    const supplements = this.ctx.storage.kv.get<CatalogSupplement[]>('world:history') ?? []
    return mergeCatalog(seed, candidates, supplements)
  }

  async syncCatalog() {
    const bucket = (this.env as WorldEnv).UPLOADS
    if (!bucket) return
    const kv = this.ctx.storage.kv
    const sync = async (file: string, key: string, parse: (input: unknown) => unknown) => {
      const obj = await bucket.get(file)
      if (!obj) {
        kv.delete(key)
        kv.delete(key + ':etag')
        return
      }
      if (obj.size > 256_000) throw new Error('Catalog exceeds size limit')
      if (kv.get<string>(key + ':etag') === obj.etag) return
      const records = parse(await obj.json())
      kv.put(key, records)
      kv.put(key + ':etag', obj.etag)
    }
    const result = await Promise.allSettled([
      sync(RESEARCH_KEY, 'world:research', parseResearchCandidates),
      sync(HISTORY_KEY, 'world:history', parseCatalogSupplements),
    ])
    for (const r of result) if (r.status === 'rejected') console.warn('catalog import failed, retaining last valid pack')

  }

  async prepareOnboarding() {
    const bucket = (this.env as WorldEnv).UPLOADS
    if (!bucket) return
    const kv = this.ctx.storage.kv
    const candidate = this.catalog().candidates.find(c => !kv.get<boolean>('onboard:' + c.slug))
    if (!candidate) return
    const key = 'research/drafts/' + candidate.slug + '.json'
    // Draft only: this never creates an active public persona or invents facts.
    await bucket.put(key, JSON.stringify({
      status: 'research-needed', candidate,
      checklist: ['Identify the person behind the street and verify the name', 'Verify claims against primary or reliable historical sources',
        'Record exact claim-to-source mappings and licensing', 'Prepare a Malay persona, stable UUID, street pin and daily routine',
        'Run existing content and persona checks before activation'],
    }), { onlyIf: { etagDoesNotMatch: '*' }, httpMetadata: { contentType: 'application/json' } })
    kv.put('onboard:' + candidate.slug, true)
  }

  // Global daily *attempt* limit. Failed generation does not refund the slot.
  claimMedia(id: string) {
    const cap = studioCap((this.env as WorldEnv).NPC_STUDIO_CAP)
    const now = Date.now()
    const day = new Date(now).toISOString().slice(0, 10)
    const kv = this.ctx.storage.kv
    const old = kv.get<Budget>('media:budget')
    const budget = old?.day === day ? old : { day, claimed: [] }
    if (budget.claimed.length >= cap || budget.claimed.includes(id)) return false
    budget.claimed.push(id)
    kv.put('media:budget', budget)
    return true
  }
}

export const worldObject = () => (exports as unknown as { World: DurableObjectNamespace<World> }).World.getByName('global')
