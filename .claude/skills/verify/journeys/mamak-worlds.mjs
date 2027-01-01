import { writeFileSync } from 'node:fs'
import { session, check, finish } from '../bin/drive.mjs'

const s = await session('mamak-worlds')
const problems = []

async function open(width, height, time, { reduced = false } = {}) {
  const page = await s.newVisitor()
  page.setDefaultTimeout(8000)
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !m.text().includes('willReadFrequently') && problems.push(m.text()))
  page.on('pageerror', (e) => problems.push(e.message))
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' })
  // Keeps a list of the people painted in the latest frame, and of every step they take between two frames.
  await page.addInitScript(() => {
    let art
    window.frames_ = { painted: [], last: {}, longest: 0, count: 0 }
    const drawGuest = (id, x, y, ...rest) => {
      const f = window.frames_
      if (!(x === 9 && y === 24)) {
        if (f.last[id]) f.longest = Math.max(f.longest, Math.hypot(x - f.last[id][0], y - f.last[id][1]))
        f.last[id] = [x, y]
        f.painted.push({ id, x, y })
      }
      return art.drawGuest(id, x, y, ...rest)
    }
    const animate = (...args) => {
      window.frames_.painted = []
      window.frames_.count++
      return art.animate(...args)
    }
    Object.defineProperty(window, 'MamakArt', { get: () => ({ ...art, drawGuest, animate }), set: (v) => { art = v } })
  })
  await page.setViewportSize({ width, height })
  await page.clock.install({ time: new Date(`2026-12-26T${time}:00+08:00`) })
  await s.go('/mamak')
  await page.waitForTimeout(400)
  return page
}

async function shot(page, name) {
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${s.dir}/${name}.png` })
  writeFileSync(`${s.dir}/${name}.aria.yml`, await page.locator('body').ariaSnapshot())
}

const people = (page) => page.evaluate(() => {
  const m = Mamak, cast = JSON.parse(document.querySelector('#mamak-roster').textContent)
  return m.plan(cast, m.minuteAt(Date.now())).map((r) => ({ ...r, name: cast.find((a) => a.id === r.id).name }))
})
// Buttons in map pixels, with the painted skin behind each one. Glasses leave six pixels of bare skin.
const sprites = (page) => page.evaluate(() => {
  const canvas = document.querySelector('#scene canvas'), ctx = canvas.getContext('2d')
  return [...document.querySelectorAll('.sprite:not([hidden])')].map((b) => {
    const [x, y] = b.dataset.position.split(',').map(Number), { data } = ctx.getImageData(x - 5, y - 12, 10, 12)
    let skin = 0
    for (let i = 0; i < data.length; i += 4) if (data[i] === 255 && data[i + 1] === 218 && data[i + 2] === 153) skin++
    return { name: b.textContent, x, y, skin, lot: MamakArt.lotAt(Math.floor(x / 16), Math.floor((y + 9) / 16)) || 'street' }
  })
})
const sprite = async (page, name) => (await sprites(page)).find((p) => p.name === name)
const lotOf = async (page, name) => (await sprite(page, name))?.lot
const longest = (page) => page.evaluate(() => window.frames_.longest)
const card = (page) => page.locator('#person-name').textContent()
const sign = (page, id) => page.locator(`#signs [data-scene=${id}]`)
async function settle(page, name) {
  let was, now = await sprite(page, name)
  do {
    was = now
    await page.waitForTimeout(400)
    now = await sprite(page, name)
  } while (now && (now.x !== was.x || now.y !== was.y))
  return now
}
// The middle of the lot's tile farthest from everyone, because a tap near someone picks them and the cast grows.
async function emptyFloor(page, lot) {
  const faces = await sprites(page)
  const tiles = await page.evaluate((lot) => Array.from({ length: 34 * 51 }, (_, i) => [i % 34, Math.floor(i / 34)]).filter((t) => MamakArt.lotAt(...t) === lot), lot)
  const room = ([x, y]) => Math.min(...faces.map((p) => Math.hypot(p.x - x, p.y - y)))
  return tiles.map(([x, y]) => [x * 16 + 8, y * 16 + 8]).reduce((a, b) => (room(b) > room(a) ? b : a))
}
// Taps a point of the map with a real pointer, scrolling the page first if a bar or the card covers it.
async function tap(page, x, y) {
  const at = await page.evaluate(([x, y]) => {
    const canvas = document.querySelector('#scene canvas')
    const spot = () => { const r = canvas.getBoundingClientRect(); return [r.left + x / canvas.width * r.width, r.top + y / canvas.height * r.height] }
    if (document.elementFromPoint(...spot()) !== canvas) scrollBy({ top: spot()[1] - innerHeight * 0.3, behavior: 'instant' })
    return spot()
  }, [x, y])
  await page.mouse.click(...at)
  await page.waitForTimeout(150)
}

for (const [size, width, height] of [['desktop', 1280, 900], ['phone', 390, 844], ['small phone', 360, 740], ['smallest phone', 320, 640]]) {
  for (const [when, time] of [['morning', '08:05'], ['midday', '13:20'], ['evening', '18:46'], ['late', '22:50']]) {
    const page = await open(width, height, time), at = `${size} ${when}`
    const rows = await people(page), out = rows.filter((r) => r.status !== 'Di rumah')
    const fit = await page.evaluate(() => {
      const box = document.querySelector('#scene canvas').getBoundingClientRect(), clipped = [...document.querySelectorAll('#signs button')].filter((b) => {
        const r = b.getBoundingClientRect(), text = b.firstElementChild
        return text.scrollWidth > b.clientWidth || r.left < box.left - 1 || r.right > box.right + 1
      })
      return {
        page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        inner: [...document.querySelectorAll('#scene, #scene *')].filter((n) => /auto|scroll/.test(getComputedStyle(n).overflow)).length,
        inside: box.left >= 0 && box.right <= innerWidth && Math.abs(box.height / box.width - 1.5) < 0.01,
        clipped: clipped.length,
        fontSize: parseFloat(getComputedStyle(document.querySelector('#signs button')).fontSize),
      }
    })
    check(`${at}: the whole map fits the width with nothing to scroll inside`, fit.page <= 0 && fit.inner === 0 && fit.inside, JSON.stringify(fit))
    check(`${at}: signs are readable and not clipped`, fit.clipped === 0 && fit.fontSize >= 11)
    const painted = await page.evaluate(() => window.frames_.painted), buttons = await sprites(page)
    check(`${at}: everyone out is painted once, inside the map`,
      painted.map((p) => p.id).sort().join() === out.map((r) => r.id).sort().join() && painted.every((p) => p.x > 0 && p.x < 544 && p.y > 0 && p.y < 816), `${painted.length} people`)
    check(`${at}: everyone out has one named button, on their painted face`,
      buttons.map((b) => b.name).sort().join() === out.map((r) => r.name).sort().join() && buttons.every((b) => b.skin >= 6),
      buttons.map((b) => `${b.name} ${b.lot} ${b.skin}`).join(', '))
    const counts = await page.locator('#signs button').evaluateAll((all) => all.map((b) => [b.dataset.scene, Number(b.querySelector('b').textContent)]))
    check(`${at}: signs count who is in place`, counts.every(([id, n]) => n === out.filter((r) => r.scene === id && r.status !== 'Dalam perjalanan').length), counts.join(' '))
    await shot(page, at.replaceAll(' ', '-'))
  }

  const page = await open(width, height, '13:20')
  const worker = (await people(page)).find((r) => r.status === 'Sedang bekerja' && !r.visiting)
  const at = await sprite(page, worker.name), before = await page.evaluate(() => scrollY)
  await tap(page, at.x, at.y)
  check(`${size}: tapping someone at work opens their card`, await card(page) === worker.name)
  const where = await page.locator('#where').textContent()
  check(`${size}: the card says what they are doing`, /^Sedang bekerja · \p{L}/u.test(where) || where.startsWith('Rehat sekejap di '), where)
  check(`${size}: the card links to the profile`, /^\/tokoh\/.+/.test(await page.getByRole('link', { name: 'Lihat profil' }).getAttribute('href')))
  await page.waitForTimeout(500)
  const clear = await page.evaluate((name) => {
    const b = [...document.querySelectorAll('.sprite')].find((n) => n.textContent === name).getBoundingClientRect()
    return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) === document.querySelector('#scene canvas')
  }, worker.name)
  check(`${size}: the card does not cover them`, clear, `scrolled ${await page.evaluate(() => scrollY) - before}px`)
  await shot(page, `${size.replaceAll(' ', '-')}-card`)
}

// In a short window the longest card is taller than the map and must not stretch it away from its signs.
for (const [size, width, height] of [['short desktop', 1280, 700], ['phone', 390, 844]]) {
  const page = await open(width, height, '10:20')
  await page.locator('#guests .guest').first().evaluate((b) => b.click())
  const { drift, side, map } = await page.evaluate(() => {
    const map = document.querySelector('#scene canvas').getBoundingClientRect()
    const drift = Math.max(...[...document.querySelectorAll('#signs button, .sprite:not([hidden])')].map((b) => {
      const r = b.getBoundingClientRect(), [x, y] = b.dataset.position.split(',').map(Number)
      return Math.hypot(r.left + r.width / 2 - map.left - x / 544 * map.width, r.top + r.height / 2 - map.top - y / 816 * map.height)
    }))
    return { drift, map: map.height, side: document.querySelector('.side').getBoundingClientRect().height }
  })
  check(`${size}: signs and buttons stay on their places with a long card open`, drift < 1.5, `${drift.toFixed(1)}px off, map ${Math.round(map)}px, side ${Math.round(side)}px`)
  await page.close()
}

{
  const page = await open(390, 844, '10:20')
  await sign(page, 'pustaka').click()
  const inside = (await people(page)).filter((r) => r.scene === 'pustaka').map((r) => r.name)
  check('places: a sign lists who is there', inside.length > 0 && (await page.locator('.guest').evaluateAll((all) => all.map((n) => n.title))).join() === inside.join(), inside.join(', '))
  check('places: the sign has its full name and headcount', await sign(page, 'pustaka').getAttribute('aria-label') === `Pejabat & Pustaka, ${inside.length} orang`)
  await shot(page, 'place')
  await tap(page, ...await emptyFloor(page, 'pustaka'))
  const everyone = (await people(page)).length, listed = await page.locator('.guest').count(), pressed = await sign(page, 'pustaka').getAttribute('aria-pressed')
  check('places: tapping its empty floor lists everyone again', pressed === 'false' && everyone > inside.length && listed === everyone, `${listed} of ${everyone}, sign pressed ${pressed}`)
}

{
  // Someone leaves their own lot for a visit, and comes back. The browser clock runs on while they walk.
  const page = await open(390, 844, '10:20')
  const trip = await page.evaluate(() => {
    const m = Mamak, cast = JSON.parse(document.querySelector('#mamak-roster').textContent), now = m.minuteAt(Date.now())
    for (let t = now + 1; ; t++) for (const row of m.plan(cast, t)) {
      const home = m.plan(cast, t - 1).find((r) => r.id === row.id)
      if (row.visiting && !home.visiting) return { name: cast.find((a) => a.id === row.id).name, from: home.scene, to: row.scene, wait: t - now }
    }
  })
  await page.clock.fastForward(trip.wait * 60000 - 15000)
  await page.waitForTimeout(12000)
  await page.evaluate(() => { window.frames_.longest = 0 })
  const seen = []
  const watch = async (until) => {
    for (let i = 0; i < 150 && !(await until()); i++) {
      const lot = await lotOf(page, trip.name)
      if (lot !== seen.at(-1)) seen.push(lot)
      if (lot === 'street' && !watch.shot) { watch.shot = true; await shot(page, 'visit-on-the-way') }
      await page.waitForTimeout(100)
    }
    await settle(page, trip.name)
    seen.push(await lotOf(page, trip.name))
  }
  await watch(async () => await lotOf(page, trip.name) === trip.to)
  const at = await sprite(page, trip.name)
  await tap(page, at.x, at.y)
  const where = await page.locator('#where').textContent()
  check('visit: the card says where they dropped by', where === `Singgah di ${await sign(page, trip.to).getAttribute('data-name')}`, `${trip.name}: ${where}`)
  await shot(page, 'visit')
  await page.clock.fastForward(6 * 60000)
  await watch(async () => seen.at(-1) !== trip.to && await lotOf(page, trip.name) === trip.from)
  const route = seen.filter((lot, i) => lot !== seen[i - 1])
  check('visit: they walk out by the street and back', route[0] === trip.from && route.at(-1) === trip.from && route.includes(trip.to) && route.filter((lot) => lot === 'street').length >= 2, route.join(' > '))
  // The quickest walk is 80ms a tile and a frame counts for at most 100ms.
  check('visit: nobody jumps between two frames', await longest(page) > 0 && await longest(page) <= 21, `longest step ${(await longest(page)).toFixed(1)}px`)
}

{
  const page = await open(390, 844, '13:20')
  const worker = (await people(page)).find((r) => r.scene === 'studio' || r.scene === 'tapak')
  const start = await sprite(page, worker.name)
  await tap(page, start.x, start.y)
  await page.getByRole('button', { name: 'Kawal watak' }).click()
  await page.evaluate(() => { window.frames_.longest = 0 })
  await tap(page, 14 * 16 + 8, 46 * 16 + 8)
  await page.waitForTimeout(1500)
  await shot(page, 'control')
  const there = await settle(page, worker.name)
  check('control: a tap walks someone from their lot into another', there.lot === 'pekan' && worker.scene !== 'pekan', `${worker.name}: ${worker.scene} > ${there.lot}`)
  check('control: the card and the signs follow them', await page.locator('#where').textContent() === 'Anda mengawal watak · di Pekan' && Number(await sign(page, 'pekan').locator('b').textContent()) === (await people(page)).filter((r) => r.scene === 'pekan').length + 1)
  await page.keyboard.press('ArrowUp')
  const up = await settle(page, worker.name)
  check('control: an arrow key takes one step', up.y === there.y - 16 && up.x === there.x, `${there.y} to ${up.y}`)
  await tap(page, 26 * 16, 43 * 16)
  const bed = await settle(page, worker.name)
  check('control: a tap on the hospital bed stops beside it', bed.lot === 'klinik' && await page.evaluate(([x, y]) => MamakArt.walkable(Math.floor(x / 16), Math.floor((y + 9) / 16)), [bed.x, bed.y]), `${bed.x},${bed.y}`)
  await sign(page, 'mamak').click()
  check('control: a tap on a sign walks to that door', (await settle(page, worker.name)).lot === 'mamak')
  await page.getByRole('button', { name: 'Lepas kawalan' }).click()
  await page.waitForTimeout(300)
  const back = await settle(page, worker.name)
  check('control: letting go walks them back to their own place', back.lot === worker.scene, back.lot)
  check('control: no step was a jump', await longest(page) <= 21, `longest step ${(await longest(page)).toFixed(1)}px`)
}

{
  const page = await open(390, 844, '17:50')
  const leaver = await page.evaluate(() => {
    const m = Mamak, cast = JSON.parse(document.querySelector('#mamak-roster').textContent), now = m.minuteAt(Date.now())
    for (let t = now + 1; ; t++) for (const row of m.plan(cast, t)) if (row.status === 'Di rumah' && m.plan(cast, now).find((r) => r.id === row.id).status !== 'Di rumah') {
      const nameOf = (r) => cast.find((a) => a.id === r.id).name
      return { name: nameOf(row), stays: nameOf(m.plan(cast, t).find((r) => r.status !== 'Di rumah')), wait: t - now }
    }
  })
  const at = await sprite(page, leaver.name)
  await tap(page, at.x, at.y)
  await page.getByRole('button', { name: 'Kawal watak' }).click()
  await tap(page, 11 * 16, 16 * 16)
  await settle(page, leaver.name)
  await page.locator('#take').focus()
  await page.clock.fastForward(leaver.wait * 60000)
  await page.waitForTimeout(600)
  check('control: when it is time to go home they are let go', await page.locator('#where').textContent() === 'Di rumah' && await page.locator('#take').isHidden(), leaver.name)
  check('keyboard: focus moves to their name when the button goes', await page.evaluate(() => document.activeElement.id) === 'person-name')
  await page.waitForTimeout(9000)
  const drawn = await page.evaluate(() => window.frames_.painted.map((p) => p.id))
  check('home: they walk off the edge and are gone', !(await sprite(page, leaver.name)) && drawn.length === (await people(page)).filter((r) => r.status !== 'Di rumah').length, `${drawn.length} still painted`)
  for (const [name, expected] of [[leaver.stays, leaver.stays], [leaver.name, 'roster-open']]) {
    const list = await open(1280, 900, '17:50')
    await list.locator(`.guest[title="${name}"]`).focus()
    await list.clock.fastForward(leaver.wait * 60000)
    await list.waitForTimeout(600)
    const at = await list.evaluate(() => document.activeElement.title || document.activeElement.id)
    check('keyboard: focus survives a change in the list of people', at === expected, `${name} > ${at || 'page'}`)
  }
}

{
  const page = await open(1280, 900, '10:20')
  const all = await people(page), other = all.find((r) => r.scene === 'studio' || r.scene === 'tapak')
  await sign(page, 'pustaka').click()
  await page.locator('.guest').first().click()
  await page.getByRole('button', { name: 'Kawal watak' }).click()
  await page.getByRole('button', { name: 'Tunjuk semua tempat' }).click()
  const at = await sprite(page, other.name)
  await tap(page, at.x, at.y)
  check('control: showing every place lets go, so a tap picks someone again', await page.locator('#person-panel').isVisible() && await card(page) === other.name, other.name)
}

{
  // Finds the two people who stand closest, then taps each one on the side that faces the other.
  let best = { gap: Infinity }
  for (const time of ['08:05', '10:20', '12:20', '13:20', '15:10', '18:46', '19:30']) {
    const all = await sprites(await open(390, 844, time))
    for (const a of all) for (const b of all) if (a.name < b.name && Math.hypot(a.x - b.x, a.y - b.y) < best.gap) best = { gap: Math.hypot(a.x - b.x, a.y - b.y), time, a, b }
  }
  const page = await open(390, 844, best.time)
  for (const [one, other] of [[best.a, best.b], [best.b, best.a]]) {
    await tap(page, one.x + Math.sign(other.x - one.x) * 5, one.y + Math.sign(other.y - one.y) * 5)
    check('tapping: each of two close people can be picked', await card(page) === one.name, `${one.name}, ${Math.round(best.gap * 390 / 544)} CSS px from ${other.name}`)
  }
  // Now walk one onto the very tile of the other and stop the clock, so they stay stacked.
  await page.getByRole('button', { name: 'Kawal watak' }).click()
  await tap(page, best.a.x, best.a.y)
  await settle(page, best.b.name)
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  await page.locator('#hide-person').click()
  const picked = []
  for (let i = 0; i < 2; i++) {
    await tap(page, best.a.x, best.a.y)
    picked.push(await card(page))
  }
  check('tapping: tapping twice reaches both of two on one tile', picked.sort().join() === [best.a.name, best.b.name].sort().join(), picked.join(', '))
}

{
  const page = await open(390, 844, '18:46')
  const pair = await page.evaluate(() => {
    const [x, y] = document.querySelector('.bubble').dataset.position.split(',').map(Number)
    return { x, y }
  })
  await tap(page, pair.x, pair.y)
  check('bubble: a tap on it opens the conversation', await page.locator('#meeting').isVisible())
  const speaker = (await page.locator('#transcript b').first().textContent())
  await page.getByRole('button', { name: 'Tutup pertemuan' }).click()
  const at = await sprite(page, speaker)
  await tap(page, at.x, at.y - 6)
  check('bubble: the people under it can still be picked', await card(page) === speaker, speaker)
}

{
  const page = await open(1280, 900, '10:20')
  await sign(page, 'studio').focus()
  const reached = []
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press('Enter')
    reached.push(await page.evaluate(() => document.activeElement.getAttribute('aria-pressed') === 'true' && document.activeElement.dataset.scene))
    await page.keyboard.press('Tab')
  }
  check('keyboard: Tab and Enter reach every sign', reached.join() === 'studio,kebun,tapak,mamak,pustaka,pekan,klinik', reached.join(' '))
  const names = new Set(), everyone = (await people(page)).length
  for (let i = 0; i < everyone; i++) {
    names.add(await page.evaluate(() => document.activeElement.className === 'sprite' && document.activeElement.textContent))
    if (i < everyone - 1) await page.keyboard.press('Tab')
  }
  check('keyboard: Tab then goes through everyone', names.size === everyone && !names.has(false), `${names.size} of ${everyone}`)
  const last = [...names].at(-1)
  await page.keyboard.press('Enter')
  check('keyboard: Enter opens that person', await card(page) === last && await page.evaluate(() => document.activeElement.id) === 'person-name', last)
  await page.getByRole('button', { name: 'Tutup panel watak' }).focus()
  await page.keyboard.press('Enter')
  check('keyboard: closing the card returns to them', await page.evaluate(() => document.activeElement.textContent) === last)
}

{
  const page = await open(390, 844, '18:07')
  const walker = (await people(page)).find((r) => r.status === 'Dalam perjalanan')
  await page.getByRole('button', { name: 'Cari tokoh' }).click()
  const entry = page.locator('#roster button', { hasText: walker.name })
  check('roster: a traveller is on the way to the mamak', (await entry.textContent()).includes('Dalam perjalanan ke mamak'))
  await shot(page, 'roster')
  await entry.click()
  check('roster: picking someone opens their card', await card(page) === walker.name)
  await page.clock.fastForward((walker.arrival - (await page.evaluate(() => Mamak.civilMinute(Mamak.minuteAt(Date.now()))))) * 60000)
  await page.waitForTimeout(500)
  check('travel: they walk into the mamak on time', (await settle(page, walker.name)).lot === 'mamak')
  await page.getByRole('button', { name: 'Tutup panel watak' }).click()
  await page.clock.fastForward(5 * 60 * 60000)
  await page.waitForTimeout(12000)
  check('home: nobody is painted and no button is left behind', await page.locator('.sprite:not([hidden])').count() === 0 && await page.evaluate(() => window.frames_.painted.length) === 0)
  check('home: the page says so', await page.getByText('Semua dah balik rumah.').isVisible())
  await shot(page, 'everyone-home')
}

{
  const page = await open(1280, 900, '18:46')
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mamak-hujan-v4')))
  check('saved meetings use the same key', saved.log.length > 0 && Number.isSafeInteger(saved.at), `${saved.log.length} meetings`)
  await page.locator('#latest').click()
  check('meeting: the latest one opens', await page.locator('#meeting').isVisible())
  await page.getByRole('button', { name: /^Tanya Tokoh · / }).click()
  check('meeting: it is labelled as scripted', await page.getByText('Tanya Tokoh · Demo berskrip').isVisible())
  await page.getByRole('button', { name: 'Tutup pertemuan' }).click()
  for (const [name, clock] of [['Pagi', '08:05'], ['Lepas kerja', '18:42'], ['Sekarang', '18:46']]) {
    await page.getByRole('button', { name, exact: true }).click()
    await page.waitForTimeout(200)
    const shown = (await sprites(page)).length
    check(`mode: ${name} starts at ${clock} with people in place`, (await page.locator('#clock').textContent()).startsWith(clock) && shown > 0, `${shown} people`)
  }
}

{
  const page = await open(390, 844, '18:46')
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await page.setViewportSize({ width: 390, height: 300 })
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await page.waitForTimeout(300)
  const before = await page.evaluate(() => window.frames_.count)
  await page.waitForTimeout(800)
  check('out of sight: the map is not drawn', await page.evaluate(() => window.frames_.count) === before && before > 0)
}

{
  const page = await open(390, 844, '13:20', { reduced: true })
  const still = () => page.evaluate(() => document.querySelector('#scene canvas').toDataURL())
  const first = await still()
  await page.waitForTimeout(1200)
  check('reduced motion: nothing moves', first === await still())
  const who = (await people(page)).find((r) => r.scene === 'tapak'), at = await sprite(page, who.name)
  await tap(page, at.x, at.y)
  await page.getByRole('button', { name: 'Kawal watak' }).click()
  await tap(page, 14 * 16 + 8, 46 * 16 + 8)
  await page.waitForTimeout(100)
  check('reduced motion: a walk order moves them at once', await lotOf(page, who.name) === 'pekan')
}

{
  const page = await open(390, 844, '23:30')
  check('screen reader: the map has a name', await page.getByRole('group', { name: 'Peta kawasan mamak' }).isVisible())
}

check('no console errors or warnings', problems.length === 0, problems.slice(0, 5).join(' | '))
await s.close()
finish()
