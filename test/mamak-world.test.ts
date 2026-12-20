import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { mamakCast } from '../src/lib/mamak-page'

type Cast = typeof mamakCast
type Visit = { id: string; status: string }
type Encounter = { id: string; t: number; people: string[] }
const scope = { module: { exports: {} } }
runInNewContext(readFileSync(new URL('../public/mamak-v1/world.js', import.meta.url), 'utf8'), scope)
const { minuteAt, wall, phase, plan, collect } = scope.module.exports as {
  minuteAt: (ms: number) => number
  wall: (t: number, h: number, m: number) => number
  phase: (t: number) => string
  plan: (cast: Cast, t: number) => Visit[]
  collect: (cast: Cast, entries: Encounter[], start: number, end: number) => Encounter[]
}
const day = minuteAt(Date.parse('2026-12-20T00:05:00Z'))
const morning = wall(day, 8, 5)
const evening = wall(day, 18, 42)
const seated = (cast: Cast, time: number) => plan(cast, time).filter(x => x.status === 'Di mamak')

describe('Mamak local world', () => {
  it('switches to a busier scene after work and tracks absent people', () => {
    expect(phase(morning)).toBe('morning')
    expect(phase(evening)).toBe('night')
    expect(seated(mamakCast, morning).length).toBeLessThan(seated(mamakCast, evening).length)
    expect(plan(mamakCast, evening).map(x => x.status)).toEqual(expect.arrayContaining([
      'Di mamak', 'Di rumah', 'Masih OT', 'Dalam perjalanan',
    ]))
  })

  it('admits a newly registered tokoh as time passes without click or fixed cast logic', () => {
    const fixture = Array.from({ length: 40 }, (_, i) => ({
      ...mamakCast[0]!, id: 'test-entrant-' + i,
    })) as unknown as Cast
    const actor = fixture.find(x =>
      plan([...mamakCast, x], evening).find(r => r.id === x.id)?.status === 'Dalam perjalanan',
    )!
    const cast = [...mamakCast, actor]
    expect(actor).toBeDefined()
    expect(seated(cast, evening).some(x => x.id === actor.id)).toBe(false)
    expect(seated(cast, evening + 12).some(x => x.id === actor.id)).toBe(true)
  })

  it('creates only co-present encounters and keeps history after everyone leaves', () => {
    const log = collect(mamakCast, [], evening, evening + 45)
    expect(log.length).toBeGreaterThanOrEqual(3)
    for (const event of log) {
      const present = seated(mamakCast, event.t).map(x => x.id)
      expect(new Set(event.people).size).toBe(2)
      expect(present).toEqual(expect.arrayContaining(event.people))
    }
    const asleep = wall(day, 23, 0)
    expect(seated(mamakCast, asleep)).toEqual([])
    const later = collect(mamakCast, log, evening + 46, asleep)
    expect(later.map(e => e.id)).toEqual(expect.arrayContaining(log.map(e => e.id)))
    expect(new Set(later.map(e => e.id)).size).toBe(later.length)
  })
})
