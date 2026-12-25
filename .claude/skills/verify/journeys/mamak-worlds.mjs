import { writeFileSync } from 'node:fs'
import { session, check, finish } from '../bin/drive.mjs'

const s = await session('mamak-worlds')
const SCENES = ['studio', 'kebun', 'tapak', 'mamak', 'pustaka', 'pekan', 'klinik']
const problems = []

async function open(width, height, time, { reduced = false } = {}) {
  const page = await s.newVisitor()
  page.setDefaultTimeout(8000)
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !m.text().includes('willReadFrequently') && problems.push(m.text()))
  page.on('pageerror', (e) => problems.push(e.message))
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' })
  // Counts how often each lot is painted, to prove the ones off screen are left alone.
  await page.addInitScript(() => {
    window.paints = {}
    const draw = CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage = function (...args) {
      const id = this.canvas.closest?.('.stage')?.dataset.scene
      if (id) window.paints[id] = (window.paints[id] || 0) + 1
      return draw.apply(this, args)
    }
  })
  await page.setViewportSize({ width, height })
  await page.clock.install({ time: new Date(`2026-12-26T${time}:00+08:00`) })
  await s.go('/mamak')
  await page.waitForTimeout(500)
  return page
}

// Chromium's full-page capture scrolls the row back to its first lot, so these shots stay inside the viewport.
async function shot(page, name) {
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${s.dir}/${name}.png` })
  writeFileSync(`${s.dir}/${name}.aria.yml`, await page.locator('body').ariaSnapshot())
}

const tab = (page, id) => page.locator(`#places [data-scene=${id}]`)
const centred = (page, id) => page.evaluate((id) => {
  const row = document.querySelector('#street'), lot = document.querySelector(`.stage[data-scene=${id}]`)
  const want = lot.offsetLeft + lot.offsetWidth / 2 - row.clientWidth / 2
  return Math.abs(Math.max(0, Math.min(row.scrollWidth - row.clientWidth, want)) - row.scrollLeft) < 3
}, id)
const people = (page) => page.evaluate(() => {
  const m = Mamak, cast = JSON.parse(document.querySelector('#mamak-roster').textContent)
  return m.plan(cast, m.minuteAt(Date.now())).map((r) => ({ ...r, name: cast.find((a) => a.id === r.id).name }))
})
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
// Every button should sit on a face that was really painted, inside its own lot. Glasses leave six pixels of bare skin.
const faces = (page) => page.evaluate(() => [...document.querySelectorAll('.sprite:not([hidden])')].map((b) => {
  const canvas = b.closest('.stage').querySelector('canvas'), box = canvas.getBoundingClientRect(), at = b.getBoundingClientRect()
  const scale = canvas.width / box.width
  const x = Math.round((at.left + at.width / 2 - box.left) * scale), y = Math.round((at.top + at.height / 2 - box.top) * scale)
  const { data } = canvas.getContext('2d').getImageData(x - 5, y - 12, 10, 12)
  let skin = 0
  for (let i = 0; i < data.length; i += 4) if (data[i] === 255 && data[i + 1] === 218 && data[i + 2] === 153) skin++
  return { name: b.textContent, scene: b.closest('.stage').dataset.scene, skin }
}))

for (const [size, width, height] of [['desktop', 1280, 900], ['phone', 390, 844], ['small phone', 360, 740]]) {
  for (const [when, time] of [['morning', '08:05'], ['midday', '13:20'], ['evening', '18:46'], ['late', '22:50']]) {
    const page = await open(width, height, time), at = `${size} ${when}`
    const rows = await people(page), out = rows.filter((r) => r.status !== 'Di rumah')
    check(`${at}: opens on the mamak`, await centred(page, 'mamak') && await tab(page, 'mamak').getAttribute('aria-pressed') === 'true')
    const counts = await page.locator('#places b').allTextContents()
    check(`${at}: tabs count who is out`, counts.join() === SCENES.map((id) => out.filter((r) => r.scene === id).length).join(), counts.join(' '))

    const before = await page.evaluate(() => ({ ...window.paints }))
    await page.waitForTimeout(400)
    const after = await page.evaluate(() => ({ ...window.paints }))
    const drawn = SCENES.filter((id) => (after[id] || 0) > (before[id] || 0))
    const visible = await page.evaluate(() => {
      const row = document.querySelector('#street').getBoundingClientRect()
      return [...document.querySelectorAll('.stage')].filter((n) => { const r = n.getBoundingClientRect(); return r.right > row.left && r.left < row.right }).map((n) => n.dataset.scene)
    })
    check(`${at}: only lots on screen are drawn`, drawn.join() === visible.join() && drawn.length < 7, drawn.join(' '))

    // Lots are only repainted while on screen, so walk the whole row before comparing buttons with paint.
    const seen = []
    for (const id of SCENES) {
      await tab(page, id).click()
      await page.waitForTimeout(650)
      if (!await centred(page, id)) check(`${at}: the ${id} tab brings it into view`, false)
      seen.push(...(await faces(page)).filter((f) => f.scene === id))
    }
    check(`${at}: everyone out has one button, on their painted face`,
      seen.map((f) => f.name).sort().join() === out.map((r) => r.name).sort().join() && seen.every((f) => f.skin >= 6),
      seen.map((f) => `${f.name} ${f.scene} ${f.skin}`).join(', '))
    check(`${at}: no sideways page scroll`, await overflow(page) <= 0)
    await tab(page, 'mamak').click()
    await page.waitForTimeout(650)
    await shot(page, at.replaceAll(' ', '-'))
  }

  const page = await open(width, height, '13:20')
  const worker = (await people(page)).find((r) => r.status === 'Sedang bekerja' && r.scene !== 'mamak')
  await tab(page, worker.scene).click()
  await page.waitForTimeout(650)
  await page.getByRole('button', { name: `Lihat ${worker.name}`, exact: true }).click()
  await page.waitForTimeout(500)
  check(`${size}: tapping someone at work opens their card`, await page.getByRole('heading', { name: worker.name }).isVisible())
  const where = await page.locator('#where').textContent()
  check(`${size}: the card says what they are doing`, /^Sedang bekerja · \p{L}/u.test(where) || where.startsWith('Rehat sekejap di '), where)
  check(`${size}: the card links to the profile`, /^\/tokoh\/.+/.test(await page.getByRole('link', { name: 'Lihat profil' }).getAttribute('href')))
  check(`${size}: only someone at the mamak can be controlled`, await page.locator('#take').isHidden())
  await shot(page, `${size.replace(' ', '-')}-card`)
}

{
  const page = await open(1280, 900, '10:20')
  await tab(page, 'studio').focus()
  const reached = []
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press('Enter')
    await page.waitForTimeout(650)
    const id = await page.evaluate(() => document.activeElement.dataset.scene)
    if (await centred(page, id) && await tab(page, id).getAttribute('aria-pressed') === 'true') reached.push(id)
    await page.keyboard.press('Tab')
  }
  check('keyboard: Tab and Enter reach every scene', reached.join() === SCENES.join(), reached.join(' '))
  // The first Tab after the last scene button lands on the first person in the row.
  const first = await page.evaluate(() => ({ name: document.activeElement.textContent, sprite: document.activeElement.className === 'sprite' }))
  await page.waitForTimeout(400)
  const inView = await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(), row = document.querySelector('#street').getBoundingClientRect(); return r.left >= row.left && r.right <= row.right })
  check('keyboard: focus moves on to a person and scrolls to them', first.sprite && inView, first.name)
  await page.keyboard.press('Enter')
  await page.waitForTimeout(400)
  check('keyboard: Enter opens that person', await page.locator('#person-name').textContent() === first.name)
}

{
  const page = await open(390, 844, '13:20')
  await page.locator('#street').hover()
  await page.mouse.wheel(260, 0)
  await page.waitForTimeout(900)
  const now = await page.locator('#places [aria-pressed=true]').getAttribute('data-scene')
  check('swipe: the row settles on a neighbour and its tab lights up', now !== 'mamak' && await centred(page, now), now)
}

{
  const page = await open(390, 844, '13:20')
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForTimeout(400)
  const turned = await centred(page, 'mamak')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(400)
  check('turning the phone keeps the mamak in the middle', turned && await centred(page, 'mamak'))
}

{
  const page = await open(390, 844, '18:07')
  const rows = await people(page), walker = rows.find((r) => r.status === 'Dalam perjalanan')
  await page.getByRole('button', { name: 'Cari tokoh' }).click()
  const entry = page.locator('#roster button', { hasText: walker.name })
  check('roster: a traveller is on the way to the mamak', (await entry.textContent()).includes('Dalam perjalanan ke mamak'))
  await shot(page, 'roster')
  await entry.click()
  await page.waitForTimeout(700)
  const spot = async () => (await faces(page)).find((f) => f.name === walker.name)
  const start = await spot()
  check('travel: they can be seen on the pavement', start?.scene === walker.scene && start.skin >= 6, `${walker.name} in ${start?.scene}`)
  await page.clock.fastForward((walker.arrival - (await page.evaluate(() => Mamak.civilMinute(Mamak.minuteAt(Date.now()))))) * 60000)
  await page.waitForTimeout(9000)
  check('travel: they walk into the mamak on time', (await spot())?.scene === 'mamak')
  await page.getByRole('button', { name: 'Tutup panel watak' }).click()
  await page.clock.fastForward(5 * 60 * 60000)
  await page.waitForTimeout(9000)
  check('home: everyone walks off and no button is left behind', await page.locator('.sprite:not([hidden])').count() === 0)
  check('home: the page says so', await page.getByText('Semua dah balik rumah.').isVisible())
}

{
  const page = await open(1280, 900, '18:46')
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mamak-hujan-v4')))
  check('saved meetings use the same key', saved.log.length > 0 && Number.isSafeInteger(saved.at), `${saved.log.length} meetings`)
  const guest = (await people(page)).find((r) => r.status === 'Di mamak')
  await page.getByRole('button', { name: `Lihat ${guest.name}`, exact: true }).click()
  await page.getByRole('button', { name: 'Kawal watak' }).click()
  await page.waitForTimeout(400)
  const x = () => page.evaluate((name) => Number([...document.querySelectorAll('.sprite')].find((b) => b.textContent === name).dataset.position.split(',')[1]), guest.name)
  const from = await x()
  await page.keyboard.press('ArrowDown')
  await page.waitForTimeout(500)
  const to = await x()
  check('control: an arrow key walks a held person', to === from + 16, `${from} to ${to}`)
  await tab(page, 'studio').click()
  await page.waitForTimeout(650)
  await page.keyboard.press('ArrowUp')
  await page.waitForTimeout(650)
  check('control: an arrow key brings a held person back into view', await centred(page, 'mamak') && await x() === from)
  await page.getByRole('button', { name: 'Lepas kawalan' }).click()
  await page.getByRole('button', { name: 'Tutup panel watak' }).click()
  await page.locator('#latest').click()
  check('meeting: the latest one opens', await page.locator('#meeting').isVisible())
  await page.getByRole('button', { name: /^Tanya Tokoh · / }).click()
  check('meeting: it is labelled as scripted', await page.getByText('Tanya Tokoh · Demo berskrip').isVisible())
  await page.getByRole('button', { name: 'Tutup pertemuan' }).click()
  for (const [name, clock] of [['Pagi', '08:05'], ['Lepas kerja', '18:42']]) {
    await tab(page, 'studio').click()
    await page.waitForTimeout(650)
    await page.getByRole('button', { name, exact: true }).click()
    await page.waitForTimeout(650)
    check(`preview: ${name} shows the mamak`, await centred(page, 'mamak'))
    check(`preview: ${name} starts at ${clock}`, (await page.locator('#clock').textContent()).startsWith(clock))
  }
}

{
  const page = await open(390, 844, '13:20', { reduced: true })
  const still = () => page.evaluate(() => [...document.querySelectorAll('.stage canvas')].map((c) => c.toDataURL()).join())
  const first = await still()
  await page.waitForTimeout(1200)
  check('reduced motion: nothing moves', first === await still())
  await tab(page, 'klinik').click()
  await page.waitForTimeout(60)
  check('reduced motion: tabs jump instead of gliding', await centred(page, 'klinik'))
}

{
  const page = await open(390, 844, '23:30')
  check('screen reader: the row of places has a name', await page.getByRole('group', { name: 'Deretan tempat' }).isVisible())
}

check('no console errors or warnings', problems.length === 0, problems.slice(0, 5).join(' | '))
await s.close()
finish()
