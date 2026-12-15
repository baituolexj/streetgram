import { createServerFn } from '@tanstack/react-start'
import type { NpcItem } from '../data/npc'
import { feedObject } from './npc.server'

export const loadNpcFeed = createServerFn({ method: 'GET' }).handler(async (): Promise<{ serverNow: number; items: NpcItem[] }> => {
  const serverNow = Date.now()
  try {
    return { serverNow, items: await feedObject().list() }
  } catch (e) {
    console.warn('npc feed:', e)
    return { serverNow, items: [] }
  }
})
