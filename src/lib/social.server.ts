import { env } from 'cloudflare:workers'
import { feedObject } from './npc.server'
import { worldObject } from './world.server'

interface DistributionEnv { SOCIAL_WEBHOOK_URL?: string; SOCIAL_WEBHOOK_TOKEN?: string }

// An opt-in handoff to the owner's authorized publisher. The receiver must
// deduplicate the idempotency key before publishing to its social accounts.
export async function distributeSocial() {
  const cfg = env as unknown as DistributionEnv
  if (!cfg.SOCIAL_WEBHOOK_URL || !cfg.SOCIAL_WEBHOOK_TOKEN) return
  const url = new URL(cfg.SOCIAL_WEBHOOK_URL)
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid social publisher URL')
  const feed = feedObject()
  if (await feed.isPaused()) return
  const items = (await feed.list()).filter(i => i.kind === 'post' && i.file.includes('/auto-'))
  await worldObject().distribute(items)
}
