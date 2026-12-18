import { describe, it, expect } from 'vitest'
import { report, simulate } from '../experiments/npc-budget/simulate'

describe.runIf(process.env.NPC_EXPERIMENT === '1')('npc model budget experiment', () => {
  it('prints wakes and model turns a day for the whole cast', () => {
    const r = report(simulate({ days: 3, cap: Number(process.env.NPC_CAP ?? 2) }))
    console.table(r.rows)
    console.log(JSON.stringify(r.perDay))
    expect(r.perDay.wakes).toBeGreaterThan(0)
  }, 120000)
})
