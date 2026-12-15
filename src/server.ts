// Worker entry: TanStack Start handles requests; the cron syncs YouTube Shorts.
import handler from '@tanstack/react-start/server-entry'
import { syncReels } from './lib/reels.server'

export default {
  fetch: handler.fetch,
  async scheduled(_event: ScheduledController, _env: unknown, ctx: ExecutionContext) {
    ctx.waitUntil(
      syncReels().then((r) => {
        if ('error' in r) console.warn('reel sync:', r.error)
      }),
    )
  },
}
