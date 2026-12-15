import { createFileRoute } from '@tanstack/react-router'
import { json } from '../../lib/photos.server'
import { publicReels } from '../../lib/reels.server'

// GET /api/reels → { synced, reels: { [handle]: { id, url, title, published } }, shop: { comic?, cards? } }
// Manual links from /admin → Terbit win over the hourly YouTube sync.
export const Route = createFileRoute('/api/reels')({
  server: {
    handlers: {
      GET: async () => json(await publicReels(), 200, { 'cache-control': 'public, max-age=60' }),
    },
  },
})
