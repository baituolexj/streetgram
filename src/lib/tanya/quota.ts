export type Usage = { day: string; count: number; visitors: Record<string, number[]> }

export function quota(value?: string) {
  return value && /^\d+$/.test(value) ? Math.min(20, Number(value)) : 0
}

// Reserve before search, including misses and failures. Every generation
// requires a reservation, and each reservation permits at most one generation.
export function reserve(previous: Usage | undefined, visitor: string, cap: number, now: number): Usage | null {
  const day = new Date(now).toISOString().slice(0, 10)
  const usage: Usage = previous?.day === day ? previous : { day, count: 0, visitors: {} }
  if (!Number.isInteger(cap) || usage.count >= Math.min(cap, 20) || !/^[a-f0-9]{64}$/.test(visitor)) return null
  const recent = (usage.visitors[visitor] ?? []).filter(at => now - at < 60_000)
  if (recent.length >= 3) return null
  return { day, count: usage.count + 1, visitors: { ...usage.visitors, [visitor]: [...recent, now] } }
}
