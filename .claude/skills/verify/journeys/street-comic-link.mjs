import { session, check, finish } from '../bin/drive.mjs'

// On a phone, a street page whose tokoh has a published comic links to it in the Shop; one without a comic shows no link.
const s = await session('street-comic-link', { viewport: { width: 390, height: 844 } })
const page = s.page

await s.go('/jalan/jalan-tun-razak')
const link = page.getByRole('link', { name: /^Baca komik/ })
check('Tun Razak street page has one comic link', (await link.count()) === 1)
await link.scrollIntoViewIfNeeded()
await s.capture('tun-razak-comic-link', page.locator('.street-about'))
await link.click()
await page.waitForURL(/\/kedai\?product=/)
check('link opens the Shop on the Tun Razak comic', /product=/.test(page.url()), page.url())
await s.capture('shop-after-click')

await s.go('/jalan/jalan-leftenan-adnan')
check('street without a comic has no comic link', (await page.getByRole('link', { name: /^Baca komik/ }).count()) === 0)
await s.capture('no-comic-street', page.locator('.street-about'))

await s.close(); finish()
