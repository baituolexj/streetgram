import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { serialize } from 'node:v8'

const [state, memory] = process.argv.slice(2)
const dir = join(state, 'v3/do/streetgram-Tokoh')
const yap = readdirSync(dir)
  .filter((f) => f.endsWith('.sqlite') && f !== 'metadata.sqlite')
  .map((f) => new DatabaseSync(join(dir, f)))
  .find((db) => db.prepare('SELECT name FROM __miniflare_do_name').get()?.name === 'yap')

const memoryTheModelWouldWrite = () => yap.prepare('INSERT OR REPLACE INTO cf_agents_context_blocks (label, content) VALUES (?, ?)').run('memory', memory)
const requestGithubWouldOpen = () => yap.prepare('INSERT OR REPLACE INTO _cf_KV (key, value) VALUES (?, ?)').run('media:open', serialize(42))

memoryTheModelWouldWrite()
requestGithubWouldOpen()
console.log('seeded legacy yap:', yap.prepare('SELECT key FROM _cf_KV').all().map((r) => r.key).join(', '))
