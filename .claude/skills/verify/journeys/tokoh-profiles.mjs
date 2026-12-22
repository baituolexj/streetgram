import { session, check, finish, URL_ } from '../bin/drive.mjs'

const profiles = [
  ['yapahloy', 'Yap Ah Loy', 'b9120274-a3c9-4210-8781-989fc7761407'],
  ['p.ramlee', 'P. Ramlee', '3a545d2e-f3e6-4e6e-89cb-0cfe03ad7081'],
  ['tunrazak', 'Tun Razak', 'c3fc62f9-3649-4d7f-a657-c0c1a42b5f45'],
]
const yap = profiles[0][2]
const s = await session('tokoh-profiles')
const page = s.page
await s.go('/')
await s.capture('feed')
for (const [handle, name, uuid] of profiles) {
  const link = page.getByRole('link', { name: handle, exact: true }).first()
  check(`feed links ${handle} by UUID`, await link.getAttribute('href') === `/tokoh/${uuid}`)
  await link.click()
  await page.getByRole('heading', { name, exact: true }).waitFor()
  check(`profile title for ${handle}`, (await page.title()).startsWith(`Diari Fiksyen ${name} (@${handle})`))
  await s.capture(handle)
  await s.go(`/tokoh/${handle}`)
  check(`old bookmark for ${handle}`, await page.getByRole('heading', { name, exact: true }).isVisible())
  await s.go('/')
}

await page.evaluate(() => localStorage.setItem('sg-follow', JSON.stringify(['yap', 'Chan Sow Lin'])))
await s.go('/jalan/jalan-yap-ah-loy')
await page.getByRole('link', { name: /Dinamakan sempena Yap Ah Loy/ }).click()
await page.waitForURL(`**/tokoh/${yap}`)
const follow = page.locator('.prof button[aria-pressed]')
await follow.waitFor()
check('the legacy follow survives the upgrade', await follow.getAttribute('aria-pressed') === 'true')
await follow.click()
await follow.click()
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('sg-follow')))
check('refollow stores UUID and keeps upcoming notifications', saved.length === 2 && saved.includes(yap) && saved.includes('Chan Sow Lin'), JSON.stringify(saved))
await s.go('/')
await page.getByRole('tab', { name: 'Ikuti' }).click()
const links = await page.locator('article a[href^="/tokoh/"]').evaluateAll((els) => els.map((e) => e.pathname))
check('following tab shows only Yap after reload', links.length > 0 && links.every((url) => url === `/tokoh/${yap}`))
await s.capture('following')
for (const key of ['yap', '00000000-0000-4000-8000-000000000000']) {
  check(`reject unknown public profile ${key}`, (await fetch(`${URL_}/tokoh/${key}`)).status === 404)
}
await s.close()
finish()
