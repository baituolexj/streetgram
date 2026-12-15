import type { Tokoh } from '../data/tokoh'

export function hourInKL(d = new Date()): number {
  return Number(
    new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Kuala_Lumpur' }).format(d),
  )
}

// The tokoh's routine status for the given KL hour.
export function moodAt(t: Tokoh, hour: number): { label: string; active: boolean } {
  let cur = t.routine[0]!
  for (const r of t.routine) if (hour >= r[0]) cur = r
  return { label: cur[1], active: cur[2] }
}
