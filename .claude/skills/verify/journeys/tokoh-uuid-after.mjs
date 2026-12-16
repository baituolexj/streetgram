import { session, check, finish, durable, r2, URL_, TOKEN } from '../bin/drive.mjs'

const YAP = 'b9120274-a3c9-4210-8781-989fc7761407'
const RAMLEE = '3a545d2e-f3e6-4e6e-89cb-0cfe03ad7081'
const MEMORY = 'Ramlee suka usik pasal bata. Janji kopi dengan dia petang Khamis.'
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date())

const s = await session('tokoh-uuid-after')
let page = s.page
const admin = (path, init = {}) =>
  fetch(`${URL_}${path}`, { method: 'POST', ...init, headers: { authorization: `Bearer ${TOKEN}`, ...init.headers } }).then(async (r) => ({ status: r.status, body: await r.json() }))
const feedRows = () => durable('Feed', 'global').sql('SELECT id, tokoh, kind FROM items ORDER BY created_at, id')
const jobs = (name) => durable('Tokoh', name)?.sql('SELECT fn, time FROM cf_agents_jobs') ?? null

await s.go('/')
const migrated = feedRows()
s.note('feed-rows-after-start', migrated)
check('feed rows carry UUIDs after the Feed object starts', migrated.length === 4 && migrated.every((r) => r.tokoh === (r.id.startsWith('yap') ? YAP : RAMLEE)), JSON.stringify(migrated))
check('migrated yap comment still shows with its handle', (await page.getByText('Salam dari @yapahloy').count()) === 1)
check('migrated ramlee comment still shows with its handle', (await page.getByText('Salam dari @p.ramlee').count()) === 1)
await s.capture('feed-migrated')

const before = durable('Tokoh', 'yap')
s.note('legacy-yap-before-alarm', { jobs: jobs('yap'), open: before.kv('media:open'), delivery: before.kv('media:delivery'), memory: before.sql(`SELECT content FROM cf_agents_context_blocks WHERE label = 'memory'`) })
const due = jobs('yap').find((j) => j.fn === 'wake')?.time
check('legacy yap has a wake due within two minutes (from the delivery)', due !== undefined && due - Date.now() < 120_000, String(due && new Date(due).toISOString()))
for (let i = 0; i < 150 && !durable('Tokoh', 'yap').kv('retired'); i++) await new Promise((r) => setTimeout(r, 1000))
const legacyYap = durable('Tokoh', 'yap')
s.note('legacy-yap-after-alarm', { jobs: jobs('yap'), retired: legacyYap.kv('retired'), llmCalls: legacyYap.kv(`llm-calls:${today}`) })
check('legacy yap alarm fired on the new code and retired it', legacyYap.kv('retired') === true)
check('retired legacy yap has no schedules left', jobs('yap').length === 0, JSON.stringify(jobs('yap')))
check('retired legacy yap made no model call', legacyYap.kv(`llm-calls:${today}`) === 1)
check('retired legacy yap added nothing to the feed', feedRows().length === 4)
check('no UUID-named agent yet, so nothing adopted before the cron', durable('Tokoh', YAP) === null)

const cron = await fetch(`${URL_}/cdn-cgi/local/scheduled?cron=${encodeURIComponent('17 * * * *')}`)
check('hourly cron handler ran', cron.ok, String(cron.status))
for (let i = 0; i < 30 && !(durable('Tokoh', YAP)?.kv('legacy:adopted') && durable('Tokoh', RAMLEE)?.kv('legacy:adopted')); i++) await new Promise((r) => setTimeout(r, 500))

const yap = durable('Tokoh', YAP)
const adopted = {
  adopted: yap?.kv('legacy:adopted'),
  memory: yap?.sql(`SELECT content FROM cf_agents_context_blocks WHERE label = 'memory'`)[0]?.content,
  open: yap?.kv('media:open'),
  delivery: yap?.kv('media:delivery'),
  llmCalls: yap?.kv(`llm-calls:${today}`),
  jobs: jobs(YAP),
}
s.note('uuid-yap-after-cron', adopted)
check('UUID yap recorded the handover', adopted.adopted === true)
check('UUID yap has the legacy memory block', adopted.memory === MEMORY, adopted.memory)
check('UUID yap has the open request', adopted.open === 42)
check('UUID yap has the pending delivery', JSON.stringify(adopted.delivery) === JSON.stringify({ request: 42, media: 'image', file: 'npc/yap/42.jpg', alt: 'Bata di tapak.' }), JSON.stringify(adopted.delivery))
const legacyFile = await fetch(`${URL_}/api/npc-media?key=${encodeURIComponent(adopted.delivery.file)}`)
check('pending delivery still serves the original file', legacyFile.ok && Buffer.from(await legacyFile.arrayBuffer()).equals(await r2.get('npc/yap/42.jpg')))
check("UUID yap carries today's model-call count", adopted.llmCalls === 1)
check('UUID yap scheduled its own wake', adopted.jobs?.filter((j) => j.fn === 'wake').length === 1, JSON.stringify(adopted.jobs))
check('UUID ramlee recorded the handover', durable('Tokoh', RAMLEE)?.kv('legacy:adopted') === true)
check('legacy ramlee was retired by the handover with no schedules left', durable('Tokoh', 'ramlee').kv('retired') === true && jobs('ramlee').length === 0, JSON.stringify(jobs('ramlee')))

const byUuid = await admin(`/api/admin/npc-wake?tokoh=${RAMLEE}`)
s.note('wake-ramlee-by-uuid', byUuid)
check('wake by UUID acts', byUuid.status === 200 && byUuid.body.outcome === 'acted', JSON.stringify(byUuid))
const bySlug = await admin('/api/admin/npc-wake?tokoh=yap')
s.note('wake-yap-by-slug', bySlug)
check('wake by slug reaches the UUID agent', bySlug.status === 200 && bySlug.body.outcome === 'acted' && durable('Tokoh', YAP).kv(`llm-calls:${today}`) === 2, JSON.stringify(bySlug))
const razak = await admin('/api/admin/npc-wake?tokoh=razak')
check('razak still has no persona, wake is 404', razak.status === 404, JSON.stringify(razak))
const rows = feedRows()
s.note('feed-rows-after-wakes', rows)
check('every feed row, old and new, carries a UUID', rows.length > 4 && rows.every((r) => r.tokoh === (r.id.startsWith('yap') ? YAP : RAMLEE)), JSON.stringify(rows))
check('legacy agents still have no schedules', jobs('yap').length === 0 && jobs('ramlee').length === 0)

const jpeg = Uint8Array.from(atob('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q=='), (c) => c.charCodeAt(0))
await fetch(`${URL_}/cdn-cgi/local/explorer/api/r2/buckets/streetgram-uploads/objects/${encodeURIComponent(`npc/${YAP}/42.jpg`)}`, { method: 'PUT', body: jpeg })
check('UUID media key is in local R2', (await r2.ls(`npc/${YAP}/`)).length === 1)
const form = { headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'alt=Bata+di+tapak.' }
const slugKey = await admin('/api/admin/npc-deliver?key=npc/yap/42.jpg', form)
check('deliver refuses a slug key', slugKey.status === 400, JSON.stringify(slugKey))
const uuidKey = await admin(`/api/admin/npc-deliver?key=npc/${YAP}/42.jpg`, form)
s.note('deliver-uuid-key', uuidKey)
check('deliver on the UUID key reaches the adopted request', uuidKey.status === 200 && uuidKey.body.ok === true, JSON.stringify(uuidKey))
const served = await fetch(`${URL_}/api/npc-media?key=${encodeURIComponent(`npc/${YAP}/42.jpg`)}`)
check('npc-media serves the UUID key', served.status === 200 && served.headers.get('content-type') === 'image/jpeg', `${served.status} ${served.headers.get('content-type')}`)

page = await s.newVisitor()
await s.go('/')
check('yap comments show after the UUID wakes', (await page.getByText('Salam dari @yapahloy').count()) === 2)
check('ramlee comments show after the UUID wakes', (await page.getByText('Salam dari @p.ramlee').count()) === 2)
await s.capture('feed-after-uuid-wakes')

await s.close()
finish()
