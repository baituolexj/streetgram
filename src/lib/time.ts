import type { Tokoh } from '../data/tokoh'

export const HOUR = 3_600_000

export const klDateTime = (d: Date): string => new Date(d.getTime() + 8 * HOUR).toISOString().slice(0, 16).replace('T', ' ')

export function ageLabel(now: number, then: number): string {
  const minutes = Math.max(1, Math.floor((now - then) / 60_000))
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}j`
}

export const startOfKLHour = (d: Date): number => Math.floor(d.getTime() / HOUR) * HOUR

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
