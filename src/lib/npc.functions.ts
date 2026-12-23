import { createServerFn } from '@tanstack/react-start'
import type { NpcItem } from '../data/npc'
import { activeTokoh } from '../data/personas'
import type { TokohId } from '../data/tokoh'
import { worldObject } from './world.server'
import type { WorldSnapshot } from './world'
import { publicCatalog, seedCatalog } from './catalog'
import { feedObject } from './npc.server'

// `active` lists the tokoh with a persona, so that routes need not import the persona files.
export const loadNpcFeed = createServerFn({ method: 'GET' }).handler(async (): Promise<{ serverNow: number; items: NpcItem[]; world: WorldSnapshot | null; active: TokohId[] }> => {
  const serverNow = Date.now()
  try {
    const feed = feedObject()
    const [items, paused] = await Promise.all([feed.list(), feed.isPaused()])
    const world = paused ? null : await worldObject().snapshot(serverNow).catch(() => null)
    return { serverNow, items, world, active: activeTokoh }
  } catch (e) {
    console.warn('npc feed:', e)
    return { serverNow, items: [], world: null, active: activeTokoh }
  }
})

export const loadWorldMap = createServerFn({ method: 'GET' }).handler(async (): Promise<{ catalog: ReturnType<typeof publicCatalog>; world: WorldSnapshot | null }> => {
  const paused = await feedObject().isPaused().catch(() => true)
  const catalog = await worldObject().catalog().catch(() => seedCatalog())
  return { catalog: publicCatalog(catalog), world: paused ? null : await worldObject().snapshot(Date.now()).catch(() => null) }
})
