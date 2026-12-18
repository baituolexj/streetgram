// A tokoh with a profile but no persona file stays inactive. Every registered tokoh may have a
// persona by now, so this file pretends Tun Razak has none.
import { describe, expect, it, vi } from 'vitest'

vi.mock('../src/data/personas', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/data/personas')>()
  const activeTokoh = real.activeTokoh.filter((id) => id !== 'razak')
  return {
    ...real,
    activeTokoh,
    isActiveTokoh: (id: string) => (activeTokoh as string[]).includes(id),
    persona: (id: string) => (id === 'razak' ? '' : real.persona(id as never)),
  }
})

const { feedAt } = await import('../src/data/feed')
const { factsFor, itemsFromReply, nowText } = await import('../src/lib/npc')

const now = new Date('2026-12-15T10:00:00+08:00')

describe('tokoh with no persona file', () => {
  it('drops comments and likes on their posts', () => {
    const ctx = { self: 'yap' as const, feed: feedAt(now, []), facts: factsFor('yap'), now, rand: () => 0 }
    expect(
      itemsFromReply(
        {
          actions: [
            { type: 'like', post: 'razak-jalan' },
            { type: 'comment', post: 'razak-jalan', text: 'Jalan yang panjang.' },
          ],
        },
        ctx,
      ),
    ).toEqual([])
  })
  it('leaves their posts out of the now block', () => {
    const text = nowText('ramlee', feedAt(now, []), now)
    expect(text).toContain('[post yap-jalan]')
    expect(text).not.toContain('razak-jalan')
  })
})
