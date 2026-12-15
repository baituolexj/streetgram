// Kedai (shophouse shelves) and the Jalan index (map, signpost rows + Menyusul), desktop and phone.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { session, check, finish } from '../bin/drive.mjs'

// A real MP4 in local R2 so hovering a street actually plays a reel.
execFileSync(join(process.env.SGV_BIN, 'sgv'), ['seed-reel', process.env.SGV_RUN_ID, 'yapahloy'])

for (const [vp, viewport] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const s = await session(`shop-jalan-${vp}`, { viewport })
  const page = s.page
  const noSideScroll = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)

  await s.go('/kedai')
  await s.capture('kedai')
  check(`${vp} signboard heading`, await page.getByRole('heading', { level: 1, name: 'Kedai Jalan Malaysia' }).isVisible())
  const goods = page.locator('.kshelf li')
  check(`${vp} 4 goods on the shelves`, (await goods.count()) === 4)
  check(`${vp} price tags`, JSON.stringify(await page.locator('.ktag').allTextContents()) === JSON.stringify(['RM 7.99', 'RM 7.99', 'RM 7.99', 'RM 15']))
  const covers = await page.locator('.kcover:not(.card)').evaluateAll((els) => els.map((e) => ({ ratio: e.clientHeight / e.clientWidth, loaded: e.querySelector('img').naturalWidth > 0 })))
  check(`${vp} 3 comic covers, 2:3 and loaded`, covers.length === 3 && covers.every((c) => c.loaded && Math.abs(c.ratio - 1.5) < 0.03), JSON.stringify(covers))
  const buy = page.getByRole('link', { name: /^Beli .+ di Gumroad, RM/ })
  check(`${vp} a Gumroad buy link per comic`, (await buy.count()) === 3 && (await buy.evaluateAll((as) => as.every((a) => a.href.startsWith('https://baituolexj.gumroad.com/l/')))))
  // Per shelf row (3 across on desktop, 2 on phone): a wrapped title must not push its button down.
  const rows = await page.locator('.kshelf').first().locator('li').evaluateAll((lis) => {
    const by = {}
    for (const li of lis) (by[li.offsetTop] ??= []).push(Math.round(li.querySelector('.kbuy').getBoundingClientRect().top))
    return Object.values(by)
  })
  check(`${vp} buy buttons line up under a wrapped title`, rows.some((r) => r.length > 1) && rows.every((r) => new Set(r).size === 1), JSON.stringify(rows))
  check(`${vp} cards not on sale yet`, await page.locator('#p-cards').getByText('Akan datang').isVisible())
  check(`${vp} kedai no sideways scroll`, await noSideScroll())

  await s.go('/kedai?product=cards')
  await s.capture('kedai-cards')
  const cards = page.locator('#p-cards')
  check(`${vp} ?product=cards marks and shows the cards`, (await cards.getAttribute('class')) === 'sel' && (await cards.evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })))

  await s.go('/jalan')
  await s.capture('jalan')
  check(`${vp} 3 open streets`, (await page.locator('.wall a.wcell').count()) === 3)
  check(`${vp} 3 coming soon`, (await page.locator('.wsoon a.wcell.lock').count()) === 3)
  check(`${vp} old name shown`, await page.getByText('HIGH STREET').isVisible())
  check(`${vp} jalan no sideways scroll`, await noSideScroll())
  await page.locator('.jmap .leaflet-tile-loaded').first().waitFor()
  check(`${vp} map pins 3 open + 3 soon`, (await page.locator('.jmap .mpin').count()) === 3 && (await page.locator('.jmap .mdot').count()) === 3)
  if (vp === 'desktop') {
    const row = page.locator('.wall a.wcell', { hasText: 'Dinamakan sempena Yap Ah Loy' })
    await row.hover()
    await row.locator('video.on').waitFor()
    check('desktop row hover plays the reel', await row.locator('video').evaluate((v) => !v.paused && v.currentTime > 0))
    await s.capture('jalan-row-hover')
    await page.mouse.move(0, 0)
    check('desktop row leave pauses the reel', await row.locator('video').evaluate((v) => v.paused))
    await page.locator('.jmap .mpin', { hasText: 'YAP AH LOY' }).locator('.plate').hover()
    const card = page.locator('.jmapwrap .mreel')
    await card.waitFor()
    await page.waitForFunction(() => document.querySelector('.jmapwrap .mreel video')?.currentTime > 0)
    const [cb, mb] = [await card.boundingBox(), await page.locator('.jmap').boundingBox()]
    check('desktop pin hover shows the reel inside the map', cb.y >= mb.y && cb.y + cb.height <= mb.y + mb.height && cb.x >= mb.x && cb.x + cb.width <= mb.x + mb.width)
    await s.capture('jalan-pin-hover')
    await page.mouse.move(0, 0)
    check('desktop pin leave hides the reel', (await card.count()) === 0)
  }
  await page.locator('.jmap .mpin', { hasText: 'P. RAMLEE' }).locator('.plate').click()
  await page.waitForURL('**/jalan/jalan-p-ramlee')
  check(`${vp} map pin opens the street`, await page.getByRole('heading', { level: 1 }).isVisible())
  await s.go('/jalan')
  await page.locator('.wall a.wcell', { hasText: 'Dinamakan sempena Yap Ah Loy' }).click()
  await page.waitForURL('**/jalan/jalan-yap-ah-loy')
  check(`${vp} row opens the street`, await page.getByRole('heading', { level: 1, name: 'Jalan Yap Ah Loy' }).isVisible())
  await s.close()
}
finish()
