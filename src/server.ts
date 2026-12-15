import handler from '@tanstack/react-start/server-entry'
import { ensureNpcSchedules } from './lib/npc.server'
import { syncReels } from './lib/reels.server'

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
  },
}
