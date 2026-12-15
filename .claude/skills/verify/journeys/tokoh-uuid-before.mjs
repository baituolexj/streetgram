import { session, check, finish, durable, URL_, TOKEN } from '../bin/drive.mjs'

const s = await session('tokoh-uuid-before')
const page = s.page
const wake = (t) => fetch(`${URL_}/api/admin/npc-wake?tokoh=${t}`, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}` } }).then((r) => r.json())

for (const t of ['yap', 'ramlee']) {
  const r = await wake(t)
  s.note(`wake-${t}`, r)
  check(`old code: ${t} wake acted`, r.outcome === 'acted' && r.added.length === 2, JSON.stringify(r))
}

const rows = durable('Feed', 'global').sql('SELECT id, tokoh, kind FROM items ORDER BY id')
s.note('feed-rows', rows)
check('old code stores slugs in items.tokoh', rows.length === 4 && rows.every((r) => r.tokoh === r.id.split('-')[0]), JSON.stringify(rows))
for (const t of ['yap', 'ramlee']) {
  const a = durable('Tokoh', t)
  check(`slug-named agent ${t} exists with a wake scheduled`, a?.sql(`SELECT fn FROM cf_agents_jobs WHERE fn = 'wake'`).length === 1)
}

await s.go('/')
check('yap comment shows on old code', (await page.getByText('Salam dari @yapahloy').count()) === 1)
check('ramlee comment shows on old code', (await page.getByText('Salam dari @p.ramlee').count()) === 1)
await s.capture('feed-old-code')

await s.close()
finish()
