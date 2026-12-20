import handler from '@tanstack/react-start/server-entry'
import { ensureNpcSchedules } from './lib/npc.server'
import { syncReels } from './lib/reels.server'

import { worldObject } from './lib/world.server'
import { distributeSocial } from './lib/social.server'

export { World } from './lib/world.server'
export { Feed, Tokoh } from './lib/npc.server'

export default {
  fetch: handler.fetch,
  async scheduled(_event: ScheduledController, _env: unknown, ctx: ExecutionContext) {
    ctx.waitUntil(
      syncReels().then((r) => {
        if ('error' in r) console.warn('reel sync:', r.error)
      }),
    )
    ctx.waitUntil(ensureNpcSchedules())
    ctx.waitUntil(worldObject().syncCatalog().then(() => worldObject().prepareOnboarding()).catch(e => console.warn('catalog sync:', e)))
    ctx.waitUntil(distributeSocial().catch(e => console.warn('social distribution:', e)))
  },
}
