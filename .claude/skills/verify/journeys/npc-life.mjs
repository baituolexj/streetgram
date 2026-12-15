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
const cron = await fetch(URL_ + '/cdn-cgi/local/scheduled?cron=' + encodeURIComponent('17 * * * *'))
check('scheduled both agents independently', cron.ok)
for (let n = 0; n < 60 && (!read('ramlee')?.jobs.length || !read('yap')?.jobs.length); n++) {
  await new Promise((r) => setTimeout(r, 100))
}
const before = read('ramlee')
check('one future phone check before any conversation', before?.jobs.length === 1 && before.jobs[0].time > Date.now())
const simultaneous = await Promise.all([wake('yap'), wake('yap')])
const first = simultaneous.find((w) => w.reason === 'act') ?? simultaneous[0]
check(
  'concurrent wakes share at most one turn',
  read('yap').calls === 1 && new Set(simultaneous.flatMap((w) => w.added ?? [])).size === 2,
  JSON.stringify(simultaneous),
)
check('a routine goal initiates a turn', first.reason === 'act' && first.added?.length === 2, JSON.stringify(first))
const quiet = await wake('yap')
check('a quiet wake skips the model', quiet.reason === 'quiet' && read('yap').calls === 1, JSON.stringify(quiet))
const notice = read('ramlee')
check('a new message leaves the peer alarm unchanged', notice.jobs[0].time === before.jobs[0].time && !notice.calls)
const second = await wake('ramlee')
const ramlee = read('ramlee')
check(
  'an early manual wake can pursue a goal without seeing a fresh comment',
  second.reason === 'act' && !ramlee.life.relationships.yap,
  JSON.stringify(second),
)
const third = await wake('yap')
const state = read('yap')
s.note('state-after', state)
check(
  'Yap cannot immediately react to Ramlee',
  third.reason === 'quiet' && state.calls === 1 && !state.life.relationships.ramlee?.lastPost?.startsWith('yap-'),
  JSON.stringify(third),
)
check(
  'the new comment is still unread',
  second.added.every((id) => !state.life.seen.includes(id)),
)
check('only one next wake per agent', state.jobs.length === 1 && ramlee.jobs.length === 1)
const feed = durable('Feed', 'global')
const replies = feed.sql('SELECT reply_to FROM items WHERE reply_to IS NOT NULL')
check('no immediate reply chain', replies.length === 0)
feed.close()
await s.go('/')
check('visitors can see both comments immediately', (await s.page.getByText('Salam dari @').count()) === 2)
await s.capture('unread')
await s.close()
finish()
