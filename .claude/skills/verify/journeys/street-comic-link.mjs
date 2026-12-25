import { session, check, finish } from '../bin/drive.mjs'

// On a phone, each street page whose tokoh has a published comic links to exactly that comic in the Shop,
// and the Shop shows that comic selected and on screen. A street without a comic shows no link.
const streets = [
  ['jalan-yap-ah-loy', 'comic', 'Ada Kerja Tak?'],
  ['jalan-p-ramlee', 'suara-siapa', 'Suara Siapa?'],
  ['jalan-tun-razak', 'tanah-ni-untuk-siapa', 'Tanah Ni Untuk Siapa?'],
  ['jalan-chan-sow-lin', 'kita-buat-sendiri', 'Kita Buat Sendiri!'],
]
const s = await session('street-comic-link', { viewport: { width: 390, height: 844 } })
const page = s.page

for (const [slug, id, title] of streets) {
  await s.go(`/jalan/${slug}`)
  const link = page.getByRole('link', { name: /^Baca komik/ })
  check(`${slug}: one comic link`, (await link.count()) === 1)
  check(`${slug}: link names ${title}`, (await link.getAttribute('aria-label')) === `Baca komik — ${title}`, await link.getAttribute('aria-label'))
  await link.scrollIntoViewIfNeeded()
  await s.capture(`${slug}-link`, page.locator('.street-about'))
  await link.click()
  await page.waitForURL(/\/kedai/)
  const url = new URL(page.url())
  check(`${slug}: product parameter is exactly ${id}`, url.pathname === '/kedai' && url.searchParams.get('product') === id && [...url.searchParams.keys()].length === 1, url.href)
  const selected = page.locator('.kshelf li.sel')
  await selected.first().waitFor()
  check(`${slug}: exactly one product selected`, (await selected.count()) === 1)
  check(`${slug}: selected product is ${title}`, (await selected.locator('b').innerText()) === title, await selected.locator('b').innerText())
  check(`${slug}: selected cover is outlined`, (await selected.locator('.kcover').evaluate((e) => getComputedStyle(e).outlineStyle)) === 'solid')
  await page.waitForTimeout(300)
  check(`${slug}: selected title is on screen`, await selected.locator('b').evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight }))
  await s.capture(`${slug}-shop`)
}

await s.go('/jalan/jalan-leftenan-adnan')
check('jalan-leftenan-adnan: no comic link', (await page.getByRole('link', { name: /^Baca komik/ }).count()) === 0)
await s.capture('jalan-leftenan-adnan-no-link', page.locator('.street-about'))

await s.go('/kedai')
check('/kedai without a parameter selects nothing', (await page.locator('.kshelf li.sel').count()) === 0)

await s.close(); finish()
