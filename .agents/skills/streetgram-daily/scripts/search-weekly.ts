// node .agents/skills/streetgram-daily/scripts/search-weekly.ts --machine <host> --sa <service-account> --state <dir> [--today YYYY-MM-DD] [--mcp-check]
// The Monday Search Console report. Read-only: aggregate Search Analytics for this site only, nothing else.
// The token is minted on <host> by gcloud impersonation and never leaves it; only API responses come back.
// --mcp-check also asks Google's hosted Search Console MCP endpoint for the same final-data reports and compares them.
// That endpoint is not documented as supported, so the report itself always comes from the API.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const PROPERTY = 'sc-domain:streetgram.liongkj.com'
const DAY = 86_400_000

interface Window { start: string; end: string }
interface Row { keys?: string[]; clicks: number; impressions: number; ctr: number; position?: number }
export interface Response { status: number; body: { rows?: Row[]; metadata?: { firstIncompleteDate?: string }; error?: { message?: string } } }
type Responses = Record<string, Response | undefined>
type Body = Record<string, unknown>
export interface Experiment { id: string; url: string; change: string; served: string | null; date?: string; pr?: string; receipt?: string; status?: string; baseline?: unknown }

export const iso = (d: number) => new Date(d).toISOString().slice(0, 10)
export const addDays = (date: string, n: number) => iso(Date.parse(date) + n * DAY)
const span = (end: string, days: number): Window => ({ start: addDays(end, 1 - days), end })
const before = (w: Window) => span(addDays(w.start, -1), (Date.parse(w.end) - Date.parse(w.start)) / DAY + 1)

/** Search Console counts days in Pacific time, so "today" is the Pacific date. */
export const pacificToday = (now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(now)

/** The day before Google's first incomplete day. Without that metadata, today minus 3 is only an estimate. */
export function lastCompleteDay(freshness: Response['body'] | undefined, today: string) {
  const first = freshness?.metadata?.firstIncompleteDate
  return first ? { day: addDays(first, -1), confirmed: true } : { day: addDays(today, -3), confirmed: false }
}

/** The earliest date among the rows. Search Analytics sorts by clicks and breaks ties arbitrarily, so row order says nothing. */
export const earliestDay = (rows: Row[]) =>
  rows.map((r) => r.keys?.[0]).filter((k): k is string => !!k && /^\d{4}-\d{2}-\d{2}$/.test(k)).sort()[0]

const body = (w: Window, extra: Body = {}): Body => ({ startDate: w.start, endDate: w.end, type: 'web', dataState: 'final', rowLimit: 250, ...extra })
const pageFilter = (url: string) => ({ dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'equals', expression: url }] }] })

/** 28 days before the change was served, and the 28 days starting the day after. */
export const experimentWindows = (served: string) => ({ baseline: span(addDays(served, -1), 28), follow: span(addDays(served, 28), 28) })

/** Every request the report needs, by name. AI scope requests ask for no query or position, which it does not have. */
export function requests(end: string, ledger: Experiment[] = [], { mcp = false } = {}) {
  const w28 = span(end, 28), p28 = before(w28), w7 = span(end, 7), p7 = before(w7)
  const r: Record<string, Body> = {
    'total.28': body(w28), 'total.prev28': body(p28), 'total.7': body(w7), 'total.prev7': body(p7),
    'query.28': body(w28, { dimensions: ['query'] }), 'query.prev28': body(p28, { dimensions: ['query'] }),
    'page.28': body(w28, { dimensions: ['page'] }), 'page.prev28': body(p28, { dimensions: ['page'] }),
    'date.56': body({ start: p28.start, end }, { dimensions: ['date'] }),
    'date.28': body(w28, { dimensions: ['date'] }),
  }
  for (const dim of ['page', 'date', 'country']) {
    r[`ai.${dim}.28`] = body(w28, { scope: 'generativeAi', dimensions: [dim] })
    r[`ai.${dim}.prev28`] = body(p28, { scope: 'generativeAi', dimensions: [dim] })
  }
  for (const e of ledger) {
    if (!e.served) continue
    const { baseline, follow } = experimentWindows(e.served)
    r[`exp.${e.id}.baseline`] = body(baseline, pageFilter(e.url))
    if (follow.end <= end) r[`exp.${e.id}.follow`] = body(follow, pageFilter(e.url))
  }
  if (mcp) for (const k of MCP_CHECKED) r[`mcp.${k}`] = { mcp: toMcp(r[k]) }
  return r
}

/** API reports repeated through the MCP endpoint when --mcp-check is on. */
export const MCP_CHECKED = ['total.28', 'page.28', 'date.28', 'ai.page.28', 'ai.date.28', 'ai.country.28']

/** The MCP query tool takes the API's fields with upper-case enums. */
export function toMcp(b: Body): Body {
  const up = (v: unknown) => String(v).toUpperCase()
  return {
    siteUrl: PROPERTY, startDate: b.startDate, endDate: b.endDate, type: up(b.type), dataState: up(b.dataState), rowLimit: b.rowLimit,
    scope: b.scope === 'generativeAi' ? 'GENERATIVE_AI' : 'OVERALL',
    ...(b.dimensions ? { dimensions: (b.dimensions as string[]).map(up) } : {}),
  }
}

const canon = (rows: Row[] = []) => rows.map((r) => JSON.stringify([r.keys ?? [], r.clicks, r.impressions, +r.ctr.toFixed(6), +(r.position ?? 0).toFixed(6)])).sort()

/** One line per checked report: whether the MCP endpoint returned the same rows as the API. */
export function mcpCheck(res: Responses) {
  return MCP_CHECKED.filter((k) => res[`mcp.${k}`]).map((k) => {
    const api = res[k], mcp = res[`mcp.${k}`]!
    if (mcp.status !== 200) return `- ${k}: MCP failed (${mcp.status}: ${mcp.body?.error?.message ?? 'no message'}); the report uses the API`
    if (!ok(api)) return `- ${k}: API failed, nothing to compare`
    const a = canon(api.body.rows), m = canon(mcp.body.rows)
    const onlyApi = a.filter((x) => !m.includes(x)), onlyMcp = m.filter((x) => !a.includes(x))
    return !onlyApi.length && !onlyMcp.length ? `- ${k}: same ${a.length} rows`
      : `- ${k}: differs. API only: ${onlyApi.slice(0, 3).join(' ') || 'none'}. MCP only: ${onlyMcp.slice(0, 3).join(' ') || 'none'}`
  })
}

// Runs one shell on <host>: mint a token once, then POST each request. Prints one JSON line per request.
const REMOTE = `set -u
SA="$1"; SITE=$(jq -rn --arg v "$2" '$v|@uri'); REQS=$(echo "$3" | base64 --decode)
TOKEN=$(gcloud auth print-access-token --impersonate-service-account="$SA" --scopes=https://www.googleapis.com/auth/webmasters.readonly --verbosity=error) || { echo '{"name":"*","status":0,"body":{"error":{"message":"gcloud could not mint a token"}}}'; exit 0; }
echo "$REQS" | jq -c '.[]' | while read -r R; do
  N=$(jq -r .name <<<"$R"); B=$(jq -c .body <<<"$R")
  if jq -e .mcp <<<"$B" >/dev/null; then
    RPC=$(jq -c '{jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"query",arguments:.mcp}}' <<<"$B")
    OUT=$(curl -sS --max-time 40 -w '\\n%{http_code}' -H @- -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d "$RPC" https://searchconsole.googleapis.com/mcp <<<"Authorization: Bearer $TOKEN")
    jq -cn --arg n "$N" --argjson s "$(tail -n1 <<<"$OUT")" --arg b "$(sed '$d' <<<"$OUT")" '($b|fromjson? // {error:{message:$b}}) as $j | if $s != 200 or $j.error then {name:$n,status:(if $s == 200 then 0 else $s end),body:{error:{message:($j.error.message // $b)}}} elif $j.result.isError then {name:$n,status:0,body:{error:{message:($j.result.content[0].text // "tool error")}}} else {name:$n,status:200,body:($j.result.structuredContent // {})} end'
    continue
  fi
  OUT=$(curl -sS --max-time 40 -w '\\n%{http_code}' -H @- -H 'Content-Type: application/json' -d "$B" "https://searchconsole.googleapis.com/webmasters/v3/sites/$SITE/searchAnalytics/query" <<<"Authorization: Bearer $TOKEN")
  jq -cn --arg n "$N" --argjson s "$(tail -n1 <<<"$OUT")" --arg b "$(sed '$d' <<<"$OUT")" '{name:$n,status:$s,body:($b|fromjson? // {error:{message:$b}})}'
done`

export function fetchAll(machine: string, sa: string, reqs: Record<string, Body>): Responses {
  const list = Object.entries(reqs).map(([name, b]) => ({ name, body: b }))
  const payload = Buffer.from(JSON.stringify(list)).toString('base64')
  const quote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`
  const cmd = `bash -c ${quote(REMOTE)} _ ${quote(sa)} ${quote(PROPERTY)} ${quote(payload)}`
  const out = execFileSync('bb', ['terminal', 'run', '--machine', machine, '--timeout', '5m', '--max-output-bytes', '4000000', '--', 'bash', '-lc', cmd], { encoding: 'utf8', maxBuffer: 64e6 })
  const res: Responses = {}
  for (const line of out.split('\n')) {
    const s = line.trim()
    if (!s.startsWith('{"name"')) continue
    const r = JSON.parse(s) as Response & { name: string }
    res[r.name] = r
  }
  return res
}

const ok = (r: Response | undefined): r is Response => r?.status === 200
const sum = (rows: Row[] = []) => {
  const clicks = rows.reduce((a, r) => a + r.clicks, 0), impressions = rows.reduce((a, r) => a + r.impressions, 0)
  return { clicks, impressions, ctr: impressions ? clicks / impressions : null }
}
type Total = ReturnType<typeof sum> & { position?: number | null }
/** A total from a request without dimensions. No rows means Search Console returned nothing, not that there were none. */
const total = (r: Response | undefined): Total | null => (ok(r) && r.body.rows?.length ? { ...sum(r.body.rows), position: r.body.rows[0].position ?? null } : null)
const status = (r: Response | undefined) => (!r ? 'not requested' : ok(r) ? 'no rows returned' : 'request failed')

/** A change smaller than two standard deviations of the difference of two counts is noise. */
export const noise = (a: number, b: number) => Math.abs(a - b) < 2 * Math.sqrt(a + b)

const pct = (x: number | null | undefined) => (x == null ? 'n/a' : `${(x * 100).toFixed(1)}%`)
const pos = (x: number | null | undefined) => (x == null ? 'n/a' : x.toFixed(1))
const delta = (a: number | null | undefined, b: number | null | undefined) => {
  if (a == null || b == null) return 'n/a'
  const d = a - b
  return `${d >= 0 ? '+' : ''}${d}${noise(a, b) ? ', within noise' : ''}`
}

function compareLine(label: string, [cur, curRes]: [Total | null, Response | undefined], [prev, prevRes]: [Total | null, Response | undefined]) {
  if (!cur) return `- ${label}: ${status(curRes)}`
  if (!prev) return `- ${label}: ${cur.clicks} clicks, ${cur.impressions} impressions, CTR ${pct(cur.ctr)}` +
    (cur.position !== undefined ? `, average position ${pos(cur.position)}` : '') + `. Earlier period: ${status(prevRes)}, so no comparison.`
  return `- ${label}: ${cur.clicks} clicks (${delta(cur.clicks, prev?.clicks)}), ${cur.impressions} impressions (${delta(cur.impressions, prev?.impressions)}), CTR ${pct(cur.ctr)} vs ${pct(prev?.ctr)}` +
    (cur.position !== undefined ? `, average position ${pos(cur.position)} vs ${pos(prev?.position)}` : '')
}

/** prevRows null or empty: the earlier period returned nothing, so rows are not compared. */
function table(rows: Row[], prevRows: Row[] | null, { position = true, limit = 10, sort = true } = {}) {
  if (!rows.length) return '  (no rows returned)'
  const prev = prevRows?.length ? new Map(prevRows.map((r) => [r.keys?.[0], r])) : null
  const shown = sort ? [...rows].sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks) : rows
  return shown.slice(0, limit).map((r) => {
    const p = prev?.get(r.keys?.[0])
    const change = prev ? ` (${p ? delta(r.impressions, p.impressions) : 'no row in the earlier period'})` : ''
    return `  - ${r.keys?.[0]}: ${r.impressions} impr${change}, ${r.clicks} clicks, CTR ${pct(r.ctr)}` + (position ? `, pos ${pos(r.position)}` : '')
  }).join('\n')
}

/** Pages and queries on the first two result pages that get impressions but almost no clicks: candidates to look at, not decisions. */
export function opportunities(pages: Row[], queries: Row[]) {
  const low = (r: Row) => r.impressions > 0 && (r.position ?? 99) <= 20 && r.clicks < r.impressions * 0.05
  const top = (rows: Row[], n: number) => rows.filter(low).sort((a, b) => b.impressions - a.impressions).slice(0, n)
  return { pages: top(pages, 3), queries: top(queries, 5) }
}

export function render({ end, today, res, ledger, confirmed = true }: { end: string; today: string; res: Responses; ledger: Experiment[]; confirmed?: boolean }) {
  const w28 = span(end, 28), p28 = before(w28), w7 = span(end, 7), p7 = before(w7)
  const rows = (k: string) => { const r = res[k]; return ok(r) ? r.body.rows ?? [] : [] }
  const tot = (k: string): [Total | null, Response | undefined] => [total(res[k]), res[k]]
  // Summed over page rows, so not a site total: a page Google left out is missing from the sum.
  const aiTotal = (k: string): [Total | null, Response | undefined] => [rows(k).length ? sum(rows(k)) : null, res[k]]
  const firstDay = earliestDay(rows('date.56'))
  const out = [`# Streetgram Search Console, week to ${end}`, '',
    `Property ${PROPERTY}. Final data only; ${confirmed ? `the last complete day is ${end}, from Google's first incomplete day` : `the last complete day is estimated as ${end} (Pacific today minus 3), because Google gave no first incomplete day`} (run ${today} Pacific).`,
    'Rows Search Console leaves out (anonymised queries, days or pages it has no data for) are not zeros, and a change between periods is not a cause.', '']
  const errors = Object.entries(res).filter(([k, r]) => !k.startsWith('mcp.') && r && r.status !== 200).map(([, r]) => r!)
  if (errors.length) out.push('## Requests that failed', ...new Set(errors.map((e) => `- ${e.status}: ${e.body?.error?.message ?? JSON.stringify(e.body).slice(0, 200)}`)), '')

  out.push('## All search (web)',
    compareLine(`28 days ${w28.start} to ${w28.end} vs ${p28.start} to ${p28.end}`, tot('total.28'), tot('total.prev28')),
    compareLine(`7 days ${w7.start} to ${w7.end} vs ${p7.start} to ${p7.end}`, tot('total.7'), tot('total.prev7')))
  if (firstDay && firstDay > p28.start) out.push(`- The earliest day Search Console reported in ${p28.start} to ${end} is ${firstDay}. That is not proof of when the site was first indexed, and days with no rows are not zeros.`)
  out.push('- Compare only the same-length windows above. Totals from reports with other windows are not evidence of growth.')
  out.push('', 'Top queries, last 28 days:', table(rows('query.28'), rows('query.prev28')),
    '', 'Top pages, last 28 days:', table(rows('page.28'), rows('page.prev28')), '')

  out.push('## Search generative AI features (separate from the totals above)',
    'Clicks, impressions and CTR only: the AI scope has no queries or positions. No rows means none reported, not none shown.',
    compareLine('28 days, sum of page rows', aiTotal('ai.page.28'), aiTotal('ai.page.prev28')),
    'By page:', table(rows('ai.page.28'), rows('ai.page.prev28'), { position: false }),
    'By country:', table(rows('ai.country.28'), rows('ai.country.prev28'), { position: false }),
    'By date:', table(rows('ai.date.28'), null, { position: false, limit: 28, sort: false }), '')

  const o = opportunities(rows('page.28'), rows('query.28'))
  out.push('## Candidates to look at', 'Pages on the first two result pages with impressions and almost no clicks. Read the page and the query before changing anything.')
  out.push(...(o.pages.length ? o.pages.map((r) => `- ${r.keys?.[0]}: ${r.impressions} impr, ${r.clicks} clicks, pos ${pos(r.position)}`) : ['- none in this period']))
  out.push(...o.queries.map((r) => `  - query "${r.keys?.[0]}": ${r.impressions} impr, pos ${pos(r.position)}`), '')

  const checks = mcpCheck(res)
  if (checks.length) out.push('## MCP cross-check (optional)', 'The same final-data reports from the hosted Search Console MCP endpoint, which Google has not documented as supported. This report uses the API either way.', ...checks, '')

  out.push('## Experiment ledger')
  if (!ledger.length) out.push('- no experiments yet')
  for (const e of ledger) {
    const head = `- ${e.id} (${e.status ?? 'open'}): ${e.url}. ${e.change}.${e.pr ? ` ${e.pr}.` : ''}`
    if (!e.served) { out.push(`${head} Not served yet; its baseline is the 28 days before it serves.`); continue }
    const { baseline, follow } = experimentWindows(e.served)
    const b = total(res[`exp.${e.id}.baseline`]), f = total(res[`exp.${e.id}.follow`])
    out.push(`${head} Served ${e.served}${e.receipt ? ` (${e.receipt})` : ''}.`,
      `  - baseline ${baseline.start} to ${baseline.end}: ${b ? `${b.impressions} impr, ${b.clicks} clicks, pos ${pos(b.position)}` : 'n/a'}`,
      f ? `  - follow-up ${follow.start} to ${follow.end}: ${f.impressions} impr (${delta(f.impressions, b?.impressions)}), ${f.clicks} clicks (${delta(f.clicks, b?.clicks)}), pos ${pos(f.position)}. Correlation only: Google, season and other changes move these too.`
        : `  - follow-up due once ${follow.end} has final data`)
  }
  return out.join('\n') + '\n'
}

export function readLedger(file: string): Experiment[] {
  if (!existsSync(file)) return []
  return readFileSync(file, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l) as Experiment)
}

if (import.meta.filename === process.argv[1]) {
  const arg = (k: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : undefined }
  const machine = arg('machine'), sa = arg('sa'), state = arg('state')
  if (!machine || !sa || !state) { console.error('usage: search-weekly.ts --machine <host> --sa <service-account> --state <dir> [--today YYYY-MM-DD] [--mcp-check]'); process.exit(2) }
  const today = arg('today') ?? pacificToday()
  const fresh = fetchAll(machine, sa, { freshness: body(span(today, 10), { dimensions: ['date'], dataState: 'all' }) })
  const probe = fresh['*'] ?? fresh.freshness
  if (probe?.status !== 200) {
    console.log(`Search Console report skipped: ${probe ? `${probe.status} ${probe.body?.error?.message ?? JSON.stringify(probe.body)}` : `no answer from ${machine}`}`)
    process.exit(1)
  }
  const { day: end, confirmed } = lastCompleteDay(probe.body, today)
  const ledger = readLedger(join(state, 'experiments.jsonl'))
  const res = fetchAll(machine, sa, requests(end, ledger, { mcp: process.argv.includes('--mcp-check') }))
  const md = render({ end, today, res, ledger, confirmed })
  mkdirSync(join(state, 'weekly'), { recursive: true })
  writeFileSync(join(state, 'weekly', `${end}.json`), JSON.stringify({ end, confirmed, today, res }, null, 1))
  writeFileSync(join(state, 'weekly', `${end}.md`), md)
  console.log(md)
}
