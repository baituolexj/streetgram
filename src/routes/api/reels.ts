import { createFileRoute } from '@tanstack/react-router'
import { json } from '../../lib/photos.server'
import { readReels } from '../../lib/reels.server'

// GET /api/reels → { synced, reels: { [handle]: { id, url, title, published } } }
export const Route = createFileRoute('/api/reels')({
  server: {
    handlers: {
      GET: async () => {
        const data = (await readReels()) ?? { synced: null, reels: {} }
        return json(data, 200, { 'cache-control': 'public, max-age=300' })
      },
    },
  },
})
