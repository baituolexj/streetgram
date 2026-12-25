import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { mamakCast } from '../src/lib/mamak-page'

type Cast = typeof mamakCast
type Visit = { id: string; status: string; scene: string | null; way?: number }
type Encounter = { id: string; t: number; people: string[] }
function load(file: string) {
  const scope = { module: { exports: {} } }
  runInNewContext(readFileSync(new URL('../public/mamak-v1/' + file, import.meta.url), 'utf8'), scope)
  return scope.module.exports
}
const { minuteAt, wall, phase, plan, collect, Break, Scenes, placeOf, spots } = load('world.js') as {
  minuteAt: (ms: number) => number
  wall: (t: number, h: number, m: number) => number
  phase: (t: number) => string
  plan: (cast: Cast, t: number) => Visit[]
  collect: (cast: Cast, entries: Encounter[], start: number, end: number) => Encounter[]
  Break: RegExp
  Scenes: { id: string; labels: string[] }[]
  placeOf: (routine: string) => string | undefined
  spots: (ids: string[], count: number, t: number) => Map<string, number>
}
const { lots, walkable } = load('scenes.js') as {
  lots: Record<string, { w: number; spots: [number, number][] }>
  walkable: (id: string, x: number, y: number) => boolean
}
const sceneIds = Scenes.map(s => s.id)
const day = minuteAt(Date.parse('2026-12-20T00:05:00Z'))
const week = Array.from({ length: 7 * 1440 }, (_, i) => wall(day, 0, 0) + i).map(t => ({ t, rows: plan(mamakCast, t) }))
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

  it('gives every working routine label a scene, so a new tokoh cannot go missing', () => {
    const labels = mamakCast.flatMap(actor => actor.routine.filter(([, , active]) => active).map(([, routine]) => routine))
    expect(labels.length).toBeGreaterThan(20)
    expect(labels.filter(routine => !Break.test(routine) && !placeOf(routine))).toEqual([])
    const listed = Scenes.flatMap(s => s.labels)
    expect(new Set(listed).size).toBe(listed.length)
  })

  it('puts everyone who is out in one scene and leaves everyone at home out of sight', () => {
    const wrong: string[] = []
    const seen = new Set<string>()
    for (const { t, rows } of week) {
      if (rows.length !== mamakCast.length) wrong.push(`${t} has ${rows.length} people`)
      for (const { id, status, scene } of rows) {
        if (scene) seen.add(scene)
        const ok = status === 'Di rumah' ? scene === null
          : status === 'Di mamak' ? scene === 'mamak'
          : sceneIds.includes(scene!) && scene !== 'mamak'
        if (!ok) wrong.push(`${t} ${id} ${status} ${scene}`)
      }
    }
    expect(wrong).toEqual([])
    expect([...seen].sort()).toEqual([...sceneIds].sort())
  })

  it('walks travellers toward the mamak without jumping back', () => {
    const middle = sceneIds.indexOf('mamak')
    const left = new Map<string, number>()
    let steps = 0
    for (const { rows } of week) for (const { id, status, scene, way } of rows) {
      if (status !== 'Dalam perjalanan') { left.delete(id); continue }
      expect(way).toBeGreaterThanOrEqual(0)
      expect(way).toBeLessThan(1)
      const distance = Math.abs(middle - sceneIds.indexOf(scene!)) - way!
      if (left.has(id)) { expect(distance).toBeLessThan(left.get(id)!); steps++ }
      left.set(id, distance)
    }
    expect(steps).toBeGreaterThan(100)
  })

  it('keeps someone on a break or on OT at their latest workplace', () => {
    const crew = (...routine: unknown[]) => Array.from({ length: 5 }, (_, i) => ({ ...mamakCast[0]!, id: 'crew-' + i, routine })) as unknown as Cast
    const scenes = (cast: Cast, t: number, status: string) => [...new Set(plan(cast, t).filter(x => x.status === status).map(x => x.scene))]
    const lunch = wall(day, 13, 30)
    expect(scenes(crew([8, 'Di klinik', true], [12, 'Rehat', true]), lunch, 'Sedang bekerja')).toEqual(['klinik'])
    expect(scenes(crew([8, 'Di lombong', true], [18, 'Tidur', false]), wall(day, 18, 0), 'Masih OT')).toEqual(['tapak'])
    expect(scenes(crew([0, 'Lepak', true]), lunch, 'Sedang bekerja')).toEqual(['pekan'])
  })

  it('has a free, reachable spot for everyone in a lot', () => {
    for (const id of sceneIds) {
      const { w, spots: places } = lots[id]!
      const door = id === 'mamak' ? [8, 15] : [0, 15]
      const reached = new Set([door.join()])
      const queue = [door as [number, number]]
      for (const [x, y] of queue) for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as [number, number][]) {
        if (a < 0 || a * 16 >= w || reached.has(a + ',' + b) || !walkable(id, a, b)) continue
        reached.add(a + ',' + b)
        queue.push([a, b])
      }
      expect(places.filter(p => !reached.has(p.join()))).toEqual([])
      expect(new Set(places.map(p => p.join())).size).toBe(places.length)
    }
    for (const { t, rows } of week) for (const id of sceneIds) {
      if (id === 'mamak') continue
      const people = rows.filter(x => x.scene === id).map(x => x.id)
      const given = spots(people, lots[id]!.spots.length, t)
      if (new Set(given.values()).size !== people.length) throw new Error(`${id} at ${t} shares a spot`)
    }
  })
})
