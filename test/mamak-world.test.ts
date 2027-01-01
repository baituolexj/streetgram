import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { mamakCast } from '../src/lib/mamak-page'

type Cast = typeof mamakCast
type Visit = { id: string; status: string; scene: string | null; way?: number; visiting?: true }
type Tile = [number, number]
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
const { lots, counters, exits, lotAt, outside, walkable, route, nearestFloor } = load('scenes.js') as {
  lots: Record<string, { x: number; y: number; door: Tile; spots: Tile[] }>
  counters: Tile[]
  exits: Tile[]
  lotAt: (x: number, y: number) => string | undefined
  outside: (x: number, y: number) => boolean
  walkable: (x: number, y: number) => boolean
  route: (start: Tile, goals: Tile[]) => Tile[]
  nearestFloor: (x: number, y: number) => Tile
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
    const fixture = Array.from({ length: 1000 }, (_, i) => ({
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

  it('moves travellers steadily from their workplace to the mamak', () => {
    const left = new Map<string, number>()
    let steps = 0
    for (const { rows } of week) for (const { id, status, way } of rows) {
      if (status !== 'Dalam perjalanan') { left.delete(id); continue }
      expect(way).toBeGreaterThanOrEqual(0)
      expect(way).toBeLessThan(1)
      if (left.has(id)) { expect(way).toBeGreaterThan(left.get(id)!); steps++ }
      left.set(id, way!)
    }
    expect(steps).toBeGreaterThan(100)
  })

  it('sends one or two workers at a time to another lot for six minutes, then back', () => {
    const wrong: string[] = []
    const lengths = new Set<number>()
    const hosts = new Set<string>()
    let busiest = 0
    for (const actor of mamakCast) {
      let since = -1
      const days = week.map(({ rows }) => rows.find(r => r.id === actor.id)!)
      days.forEach((row, i) => {
        if (row.visiting && since < 0) since = i
        if (row.visiting) {
          hosts.add(row.scene!)
          if (row.status !== 'Sedang bekerja' || row.scene === 'mamak') wrong.push(`${actor.id} visits ${row.scene} while ${row.status}`)
        } else if (since >= 0) {
          const [before, during] = [days[since - 1]!, days[since]!]
          lengths.add(i - since)
          for (const r of [before, row]) if (r.status !== 'Sedang bekerja' || r.scene !== before.scene) wrong.push(`${actor.id} at ${i} does not come back to work`)
          if (during.scene === before.scene) wrong.push(`${actor.id} at ${i} visits their own workplace`)
          since = -1
        }
      })
    }
    for (const { rows } of week) busiest = Math.max(busiest, rows.filter(r => r.visiting).length)
    expect(wrong).toEqual([])
    expect([...lengths]).toEqual([6])
    expect(busiest).toBe(2)
    expect([...hosts].sort()).toEqual(['kebun', 'klinik', 'pekan', 'pustaka', 'studio', 'tapak'])
  })

  it('keeps someone on a break or on OT at their latest workplace', () => {
    const crew = (...routine: unknown[]) => Array.from({ length: 5 }, (_, i) => ({ ...mamakCast[0]!, id: 'crew-' + i, routine })) as unknown as Cast
    const scenes = (cast: Cast, t: number, status: string) => [...new Set(plan(cast, t).filter(x => x.status === status && !x.visiting).map(x => x.scene))]
    const lunch = wall(day, 13, 30)
    expect(scenes(crew([8, 'Di klinik', true], [12, 'Rehat', true]), lunch, 'Sedang bekerja')).toEqual(['klinik'])
    expect(scenes(crew([8, 'Di lombong', true], [18, 'Tidur', false]), wall(day, 18, 0), 'Masih OT')).toEqual(['tapak'])
    expect(scenes(crew([0, 'Lepak', true]), lunch, 'Sedang bekerja')).toEqual(['pekan'])
  })

  it('joins every lot to every other by floor that people can walk on', () => {
    const doors = sceneIds.map(id => lots[id]!.door)
    for (const from of doors) for (const to of doors) {
      let at = from
      for (const step of route(from, [to])) {
        expect(Math.abs(step[0] - at[0]) + Math.abs(step[1] - at[1])).toBe(1)
        expect(walkable(...step)).toBe(true)
        at = step
      }
      expect(at.join()).toBe(to.join())
    }
    for (const id of sceneIds) {
      const { door, spots: places } = lots[id]!
      expect(new Set(places.map(p => p.join())).size).toBe(places.length)
      for (const place of id === 'mamak' ? [...places, ...counters] : places) {
        expect(lotAt(...place)).toBe(id)
        expect(route(door, [place]).at(-1)!.join()).toBe(place.join())
        expect(outside(...route(place, exits).at(-1)!)).toBe(true)
      }
    }
  })

  it('never puts anyone on the mine shaft, the forge or the hospital bed', () => {
    const { tapak, klinik } = { tapak: lots.tapak!, klinik: lots.klinik! }
    const shaft: Tile = [tapak.x + 2, tapak.y + 5], forge: Tile = [tapak.x + 7, tapak.y + 5], bed: Tile = [klinik.x + 2, klinik.y + 9]
    for (const spot of [shaft, forge, bed]) {
      expect(walkable(...spot)).toBe(false)
      expect(walkable(...nearestFloor(...spot))).toBe(true)
    }
  })

  it('has a spot of their own for everyone in a lot, visitors included', () => {
    for (const { t, rows } of week) for (const id of sceneIds) {
      if (id === 'mamak') continue
      const people = rows.filter(x => x.scene === id).map(x => x.id)
      const given = spots(people, lots[id]!.spots.length, t)
      if (new Set(given.values()).size !== people.length) throw new Error(`${id} at ${t} shares a spot`)
    }
  })
})
