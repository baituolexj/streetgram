// Journey library for `sgv drive RUN script.mjs`. Import it from a journey script:
//   import { session, r2, check } from '../bin/drive.mjs'
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync, appendFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { deserialize } from 'node:v8'

const need = (k) => process.env[k] || (console.error(`drive.mjs: ${k} unset; run via "sgv drive RUN script.mjs"`), process.exit(2))
export const URL_ = need('SGV_URL')
export const TOKEN = need('SGV_TOKEN')
export const RUN_ID = need('SGV_RUN_ID')
const EVIDENCE = need('SGV_EVIDENCE')
const { chromium } = createRequire(join(need('SGV_TOOLS'), 'package.json'))('playwright-core')

let failures = 0
// Record a named assertion. Failures are logged, not thrown, so one run reports every broken step.
export function check(name, ok, detail = '') {
  const line = `${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`
  console.log(line)
  if (!ok) failures++
  return ok
}

// One browser session whose artifacts go to $SGV_EVIDENCE/<feature>/.
export async function session(feature, { viewport = { width: 1280, height: 900 } } = {}) {
  const dir = join(EVIDENCE, feature)
  mkdirSync(dir, { recursive: true })
  const log = join(dir, 'browser.log')
  const browser = await chromium.launch()
  let context, page
  async function open() {
    context = await browser.newContext({ viewport, locale: 'ms-MY', timezoneId: 'Asia/Kuala_Lumpur' })
    page = await context.newPage()
    page.on('console', (m) => m.type() === 'error' && appendFileSync(log, `${new Date().toISOString()} console.error ${m.text()}\n`))
    page.on('pageerror', (e) => appendFileSync(log, `${new Date().toISOString()} pageerror ${e.message}\n`))
    page.on('requestfailed', (r) => appendFileSync(log, `${new Date().toISOString()} requestfailed ${r.method()} ${r.url()} ${r.failure()?.errorText}\n`))
    page.on('response', (r) => r.status() >= 400 && appendFileSync(log, `${new Date().toISOString()} http ${r.status()} ${r.request().method()} ${r.url()}\n`))
  }
  await open()
  let n = 0
  const step = () => String(++n).padStart(2, '0')
  return {
    get page() { return page },
    dir,
    // A new visitor: fresh context, so no HTTP cache, cookies or sessionStorage carry over.
    async newVisitor() {
      await context.close()
      await open()
      return page
    },
    go: (path) => page.goto(URL_ + path, { waitUntil: 'networkidle' }),
    // Screenshot + ARIA snapshot of the same moment: the pair is the proof of one step.
    async capture(name, locator = page.locator('body')) {
      const s = step()
      await page.screenshot({ path: join(dir, `${s}-${name}.png`), fullPage: true })
      writeFileSync(join(dir, `${s}-${name}.aria.yml`), await locator.ariaSnapshot())
    },
    note: (name, data) => writeFileSync(join(dir, `${name}.json`), JSON.stringify(data, null, 2)),
    close: () => browser.close(),
  }
}

// Read-only view of local R2 through the dev server's Local Explorer API.
const R2 = () => `${URL_}/cdn-cgi/local/explorer/api/r2/buckets/streetgram-uploads/objects`
export const r2 = {
  // The list endpoint omits custom metadata, so each object is re-read metadata-only.
  async ls(prefix) {
    const j = await (await fetch(`${R2()}?prefix=${encodeURIComponent(prefix)}`)).json()
    return Promise.all(
      j.result.map(async (o) => {
        const m = await (await fetch(`${R2()}/${encodeURIComponent(o.key)}`, { headers: { 'cf-metadata-only': 'true' } })).json()
        return { key: o.key, size: o.size, meta: m.result?.custom_metadata || {} }
      }),
    )
  },
  async get(key) {
    const r = await fetch(`${R2()}/${encodeURIComponent(key)}`)
    return r.ok ? new Uint8Array(await r.arrayBuffer()) : null
  },
}

// Unlike the Local Explorer query API, this can read ctx.storage.kv (table _cf_KV, V8-serialized values).
export function durable(cls, name) {
  const dir = join(need('SGV_STATE'), 'v3/do', `streetgram-${cls}`)
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.sqlite') && f !== 'metadata.sqlite')) {
    const db = new DatabaseSync(join(dir, f), { readOnly: true })
    if (db.prepare('SELECT name FROM __miniflare_do_name').get()?.name !== name) {
      db.close()
      continue
    }
    return {
      sql: (q, ...p) => db.prepare(q).all(...p),
      kv: (key) => {
        const row = db.prepare('SELECT value FROM _cf_KV WHERE key = ?').get(key)
        return row ? deserialize(Buffer.from(row.value)) : undefined
      },
      close: () => db.close(),
    }
  }
  return null
}

export function finish() {
  console.log(failures ? `\n${failures} check(s) FAILED. Evidence: ${EVIDENCE}` : `\nall checks passed. Evidence: ${EVIDENCE}`)
  process.exitCode = failures ? 1 : 0
}
