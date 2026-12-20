import { DurableObject } from 'cloudflare:workers'
import { quota, reserve, type Usage } from './quota'

// A future dedicated singleton binding, deliberately absent from the live Worker.
// Only aggregate counts, minute timestamps and opaque daily visitor keys enter it.
export class TanyaBudget extends DurableObject<{ TANYA_DAILY_CAP?: string }> {
  async claim(visitor: string) {
    const kv = this.ctx.storage.kv
    const now = Date.now()
    const previous = kv.get<Usage>('usage')
    const next = reserve(previous, visitor, quota(this.env.TANYA_DAILY_CAP), now)
    if (!next) return false
    kv.put('usage', next)
    if (next.day !== previous?.day) await this.ctx.storage.setAlarm(Date.parse(next.day) + 86_400_000)
    return true
  }

  async alarm() {
    const kv = this.ctx.storage.kv
    const usage = kv.get<Usage>('usage')
    if (usage && usage.day !== new Date().toISOString().slice(0, 10)) kv.delete('usage')
  }
}
