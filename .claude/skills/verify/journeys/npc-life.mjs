import { session, check, finish, durable, URL_, TOKEN } from '../bin/drive.mjs'

const ids = { yap: 'b9120274-a3c9-4210-8781-989fc7761407', ramlee: '3a545d2e-f3e6-4e6e-89cb-0cfe03ad7081' }
const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date())
const read = (name) => {
  const a = durable('Tokoh', ids[name])
  if (!a) return null
  if (!a.sql("SELECT name FROM sqlite_master WHERE name='cf_agents_jobs'").length) {
    a.close()
    return null
  }
  const life = a.kv('npc:life:v1')
  const calls = a.kv('llm-calls:' + date)
  const jobs = a.sql("SELECT time FROM cf_agents_jobs WHERE fn='wake'")
  a.close()
  return { life, calls, jobs }
}
const wake = (name) =>
  fetch(URL_ + '/api/admin/npc-wake?tokoh=' + name, {
    method: 'POST',
    headers: { authorization: 'Bearer ' + TOKEN },
  }).then((r) => r.json())

const s = await session('npc-life')
const simultaneous = await Promise.all([wake('yap'), wake('yap')])
const first = simultaneous.find((w) => w.reason === 'act') ?? simultaneous[0]
check(
  'concurrent wakes share at most one turn',
  read('yap').calls === 1 && new Set(simultaneous.flatMap((w) => w.added ?? [])).size === 2,
  JSON.stringify(simultaneous),
)
check('a routine goal initiates a turn', first.reason === 'act' && first.added?.length === 2, JSON.stringify(first))
for (let n = 0; n < 40 && !read('ramlee')?.jobs.length; n++) await new Promise((r) => setTimeout(r, 100))
const notice = read('ramlee')
check(
  'social activity brought forward a wake without a model call',
  notice?.jobs.length === 1 && notice.jobs[0].time > Date.now() && notice.jobs[0].time - Date.now() <= 25 * 60000 && !notice.calls,
  JSON.stringify(notice),
)
const quiet = await wake('yap')
check(
  'a quiet wake skips the model',
  quiet.reason === 'quiet' && quiet.outcome === 'wait' && read('yap').calls === 1,
  JSON.stringify(quiet),
)
const second = await wake('ramlee')
check('Ramlee notices Yap', second.reason === 'react' && read('ramlee').life.relationships.yap.interactions >= 1)
const third = await wake('yap')
check('Yap replies once', third.reason === 'react' && third.added?.length === 1, JSON.stringify(third))
const after = await wake('yap')
const state = read('yap')
s.note('state-after', state)
check('no duplicate reply or call', after.reason === 'quiet' && state.calls === 2 && state.life.inbox.length === 0)
check('only one next wake', state.jobs.length === 1)
const feed = durable('Feed', 'global')
const replies = feed.sql('SELECT reply_to FROM items WHERE reply_to IS NOT NULL')
check(
  'reply points to the correct committed comment',
  replies.length === 1 && second.added?.includes(replies[0].reply_to),
  JSON.stringify(replies),
)
feed.close()
await s.go('/')
check('reply visible to visitors', (await s.page.getByText('Terima kasih atas komen tadi.').count()) === 1)
await s.capture('reply')
await s.close()
finish()
