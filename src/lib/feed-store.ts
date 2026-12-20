import type { NpcItem } from '../data/npc'
import { byUuid, posts, tokoh, tokohList, type TokohId } from '../data/tokoh'
import { activityAt } from './npc-life'
import { HOUR, hourInKL, startOfKLHour } from './time'

export type SqlValue = string | number | null
export type Row = Record<string, SqlValue>
export interface Sql {
  exec(query: string, ...bindings: SqlValue[]): Row[]
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    tokoh TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('status', 'comment', 'like')),
    publish_at INTEGER NOT NULL,
    on_post TEXT,
    reply_to TEXT,
    text TEXT,
    fact_text TEXT,
    fact_source INTEGER,
    hidden INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS one_like_per_post ON items (tokoh, on_post) WHERE kind = 'like'`,
  `CREATE INDEX IF NOT EXISTS by_publish_at ON items (publish_at)`,
  `CREATE INDEX IF NOT EXISTS by_post_target ON items (on_post, publish_at)`,
  `CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS media_posts (
    id TEXT PRIMARY KEY,
    tokoh TEXT NOT NULL,
    publish_at INTEGER NOT NULL,
    media TEXT NOT NULL CHECK (media IN ('image', 'reel')),
    file TEXT NOT NULL,
    alt TEXT NOT NULL,
    caption TEXT NOT NULL,
    request INTEGER NOT NULL,
    hidden INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS media_by_publish_at ON media_posts (publish_at)`,
  `CREATE INDEX IF NOT EXISTS media_by_file ON media_posts (file)`,
]

const LIST_WINDOW = 14 * 24 * HOUR
const LIST_MAX = 300

const owner = new Map(posts.map((p) => [p.id, p.tokoh]))

function toRow(i: Exclude<NpcItem, { kind: 'post' }>): SqlValue[] {
  switch (i.kind) {
    case 'status':
      return [i.id, tokoh[i.tokoh].uuid, i.kind, i.publishAt, null, null, i.caption, i.fact?.text ?? null, i.fact?.source ?? null]
    case 'comment':
      return [i.id, tokoh[i.tokoh].uuid, i.kind, i.publishAt, i.on, i.replyTo ?? null, i.text, null, null]
    case 'like':
      return [i.id, tokoh[i.tokoh].uuid, i.kind, i.publishAt, i.on, null, null, null, null]
  }
}

const str = (v: SqlValue) => (typeof v === 'string' ? v : null)

function fromRow(r: Row): NpcItem | null {
  const id = str(r.id)
  const who = byUuid(str(r.tokoh) ?? '')
  const on = str(r.on_post)
  const text = str(r.text)
  if (!id || !who || typeof r.publish_at !== 'number') return null
  const base = { id, tokoh: who, publishAt: r.publish_at }
  switch (r.kind) {
    case 'status': {
      if (!text) return null
      const factText = str(r.fact_text)
      return typeof r.fact_source === 'number' && factText
        ? { ...base, kind: 'status', caption: text, fact: { text: factText, source: r.fact_source } }
        : { ...base, kind: 'status', caption: text }
    }
    case 'comment': {
      if (!on || !text) return null
      const replyTo = str(r.reply_to)
      return replyTo ? { ...base, kind: 'comment', on, replyTo, text } : { ...base, kind: 'comment', on, text }
    }
    case 'like':
      return on ? { ...base, kind: 'like', on } : null
    default:
      return null
  }
}

function postFromRow(r: Row): NpcItem | null {
  const id = str(r.id)
  const who = byUuid(str(r.tokoh) ?? '')
  const file = str(r.file)
  const alt = str(r.alt)
  const caption = str(r.caption)
  const media = r.media === 'image' || r.media === 'reel' ? r.media : null
  if (!id || !who || !file || alt === null || !caption || !media) return null
  if (typeof r.publish_at !== 'number' || typeof r.request !== 'number') return null
  return { id, tokoh: who, publishAt: r.publish_at, kind: 'post', media, file, alt, caption, request: r.request }
}

function rewriteSlugRows(sql: Sql) {
  for (const t of tokohList) for (const table of ['items', 'media_posts']) sql.exec(`UPDATE OR IGNORE ${table} SET tokoh = ? WHERE tokoh = ?`, t.uuid, t.id)
}

export class FeedStore {
  constructor(private sql: Sql) {
    for (const s of SCHEMA) sql.exec(s)
    rewriteSlugRows(sql)
    this.alignDrafts(Date.now())
  }

  // The previous engine queued stories 1–24h ahead, sometimes in a different shift.
  // Move only unpublished mismatches forward to the next matching KL activity.
  private alignDrafts(now: number) {
    for (const row of this.sql.exec("SELECT id, tokoh, publish_at, created_at FROM items WHERE kind='status' AND hidden=0 AND publish_at > ?", now)) {
      const id = byUuid(String(row.tokoh))
      if (!id) continue
      const draft = activityAt(id, new Date(Number(row.created_at)))
      const due = new Date(Number(row.publish_at))
      if (!draft.active || draft.start === activityAt(id, due).start) continue
      const next = startOfKLHour(due) + ((draft.start - hourInKL(due) + 24) % 24) * HOUR
      this.sql.exec('UPDATE items SET publish_at = ? WHERE id = ?', next, row.id!)
    }
  }

  drafts(id: TokohId, now: number) {
    return this.sql.exec("SELECT * FROM items WHERE kind='status' AND hidden=0 AND tokoh=? AND publish_at > ? ORDER BY publish_at", tokoh[id].uuid, now)
      .map(fromRow).filter((i): i is Extract<NpcItem, {kind: 'status'}> => i?.kind === 'status')
  }

  commit(items: NpcItem[], now = Date.now()) {
    if (this.isPaused()) return []
    const visible = this.list(now)
    const accepted = items.filter(item => {
      if (item.kind === 'status') return activityAt(item.tokoh, new Date(item.publishAt)).key === activityAt(item.tokoh, new Date(now)).key
      if (item.kind === 'post') return true
      if (!owner.has(item.on) && !visible.some(p => (p.kind === 'post' || p.kind === 'status') && p.id === item.on)) return false
      if (item.kind === 'like' || !item.replyTo) return true
      return visible.some(c => c.kind === 'comment' && c.on === item.on && c.id === item.replyTo && c.tokoh !== item.tokoh)
    })
    return this.append(accepted, now)
  }

  append(items: NpcItem[], now = Date.now()): string[] {
    const added: string[] = []
    for (const i of items) {
      if (i.kind === 'post') {
        const inserted = this.sql.exec(
          `INSERT OR IGNORE INTO media_posts (id, tokoh, publish_at, media, file, alt, caption, request, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
          i.id, tokoh[i.tokoh].uuid, i.publishAt, i.media, i.file, i.alt, i.caption, i.request, now,
        )
        if (inserted.length) added.push(i.id)
        continue
      }
      if (i.kind === 'like' && this.ownerOf(i.on) === i.tokoh) continue
      const inserted = this.sql.exec(
        `INSERT OR IGNORE INTO items (id, tokoh, kind, publish_at, on_post, reply_to, text, fact_text, fact_source, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
        ...toRow(i),
        now,
      )
      if (inserted.length) added.push(i.id)
    }
    return added
  }

  private ownerOf(post: string): TokohId | undefined {
    const row =
      this.sql.exec('SELECT tokoh FROM media_posts WHERE id = ?', post)[0] ??
      this.sql.exec(`SELECT tokoh FROM items WHERE id = ? AND kind = 'status'`, post)[0]
    return owner.get(post) ?? byUuid(str(row?.tokoh ?? null) ?? '')
  }

  hasVisibleMedia(file: string, now = Date.now()): boolean {
    return !this.isPaused() && this.sql.exec('SELECT id FROM media_posts WHERE file = ? AND hidden = 0 AND publish_at <= ? LIMIT 1', file, now).length > 0
  }

  isPaused(): boolean {
    return this.sql.exec(`SELECT value FROM settings WHERE name = 'paused'`)[0]?.value === 1
  }

  setPaused(on: boolean): void {
    this.sql.exec(`INSERT INTO settings (name, value) VALUES ('paused', ?) ON CONFLICT (name) DO UPDATE SET value = excluded.value`, on ? 1 : 0)
  }

  list(now: number, phone?: { self: TokohId; through: number; seen?: string[] }): NpcItem[] {
    if (this.isPaused()) return []
    const window = [now, now - LIST_WINDOW, LIST_MAX] as const
    // A long model turn can commit well after its nominal publish time.
    // Apply the same cutoff to the public prompt, inbox and tool targets.
    // A new schedule can move the cutoff behind a read already made.
    // Only keep those rows if the normal visibility query still returns them.
    const seen = new Set(phone?.seen)
    const readable = (r: Row) =>
      !phone || r.tokoh === tokoh[phone.self].uuid || seen.has(String(r.id)) ||
      Math.max(Number(r.publish_at), Number(r.created_at)) <= phone.through
    const items = this.sql
      .exec('SELECT * FROM items WHERE hidden = 0 AND publish_at <= ? AND publish_at > ? ORDER BY publish_at DESC, id DESC LIMIT ?', ...window)
      .filter(readable).map(fromRow)
    const media = this.sql
      .exec('SELECT * FROM media_posts WHERE hidden = 0 AND publish_at <= ? AND publish_at > ? ORDER BY publish_at DESC, id DESC LIMIT ?', ...window)
      .filter(readable).map(postFromRow)
    return [...items, ...media]
      .filter((i): i is NpcItem => i !== null)
      .sort((a, b) => a.publishAt - b.publishAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  }

  hide(id: string): boolean {
    const hidden = this.sql.exec(
      `WITH RECURSIVE thread(id) AS (
         SELECT id FROM items WHERE id = ?
         UNION SELECT items.id FROM items JOIN thread ON items.reply_to = thread.id
       )
       UPDATE items SET hidden = 1 WHERE id IN (SELECT id FROM thread) RETURNING id`,
      id,
    )
    const post = this.sql.exec('UPDATE media_posts SET hidden = 1 WHERE id = ? RETURNING id', id)
    return hidden.length + post.length > 0
  }
}
