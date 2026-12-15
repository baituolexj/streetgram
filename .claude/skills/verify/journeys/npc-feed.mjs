// Journey: NPC agents. Empty feed, admin wakes (dev canned model reply), AI label, Razak untouched, pause, hide.
import { session, check, finish, URL_, TOKEN } from '../bin/drive.mjs'

const s = await session('npc-feed')
let page = s.page
const admin = (path, token = TOKEN) =>
  fetch(`${URL_}${path}`, { method: 'POST', headers: token ? { authorization: `Bearer ${token}` } : {} }).then(async (r) => ({ status: r.status, body: await r.json() }))
const fresh = async () => {
  page = await s.newVisitor()
  await s.go('/')
}
const npcComments = (handle) => page.getByText(`Salam dari @${handle}`).count()
const razakPost = () => page.locator(`article.post:has(a[href="/jalan/jalan-tun-razak"])`).first()

await s.go('/')
check('feed renders', await page.getByRole('tab', { name: 'Untuk anda' }).isVisible())
check('no NPC comment text yet', (await page.getByText('Salam dari').count()) === 0)
await s.capture('feed-empty')

const noToken = await admin('/api/admin/npc-wake?tokoh=yap', null)
check('wake without token is 401', noToken.status === 401, JSON.stringify(noToken))
const razak = await admin('/api/admin/npc-wake?tokoh=razak')
check('razak has no persona, wake is 404', razak.status === 404, JSON.stringify(razak))
const yap = await admin('/api/admin/npc-wake?tokoh=yap')
s.note('wake-yap', yap)
check('yap wake acted and added 2 items', yap.status === 200 && yap.body.outcome === 'acted' && yap.body.added.length === 2, JSON.stringify(yap))
const ramlee = await admin('/api/admin/npc-wake?tokoh=ramlee')
s.note('wake-ramlee', ramlee)
check('ramlee wake acted', ramlee.status === 200 && ramlee.body.outcome === 'acted', JSON.stringify(ramlee))

await fresh()
check('yap NPC comment shows', (await npcComments('yapahloy')) === 1)
check('ramlee NPC comment shows', (await npcComments('p.ramlee')) === 1)
check('NPC comments carry the AI label', (await page.getByText('AI · Fiksyen').count()) >= 2)
await razakPost().scrollIntoViewIfNeeded()
check('nothing NPC lands on Tun Razak post', (await razakPost().getByText('Salam dari').count()) === 0)
await s.capture('feed-seeded')

const pause = await admin('/api/admin/npc-pause?on=true')
check('pause returns paused true', pause.status === 200 && pause.body.paused === true, JSON.stringify(pause))
await fresh()
check('paused feed hides every NPC comment', (await page.getByText('Salam dari').count()) === 0)
const pausedWake = await admin('/api/admin/npc-wake?tokoh=yap')
check('wake while paused does nothing', pausedWake.body.outcome === 'paused', JSON.stringify(pausedWake))
await s.capture('feed-paused')
const resume = await admin('/api/admin/npc-pause?on=false')
check('resume returns paused false', resume.status === 200 && resume.body.paused === false, JSON.stringify(resume))

const commentId = yap.body.added.find((id) => id.endsWith('-1'))
const hide = await admin(`/api/admin/npc-hide?id=${commentId}`)
check('hide returns 200', hide.status === 200 && hide.body.hidden === true, JSON.stringify(hide))
const hideMissing = await admin('/api/admin/npc-hide?id=nope')
check('hide unknown id is 404', hideMissing.status === 404)

await fresh()
check('hidden yap comment is gone', (await npcComments('yapahloy')) === 0)
check('ramlee comment is back after resume', (await npcComments('p.ramlee')) === 1)
await s.capture('feed-after-hide')

await s.close()
finish()
