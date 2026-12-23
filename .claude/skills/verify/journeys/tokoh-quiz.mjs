import { session, check, finish } from '../bin/drive.mjs'

const RIGHT = ['17 tahun', 'Kapitan Cina ketiga', 'Kilang bata']
const s = await session('tokoh-quiz')

for (const [size, width, height] of [['phone', 390, 844], ['short phone', 360, 600], ['desktop', 1280, 900]]) {
  const page = await s.newVisitor()
  page.setDefaultTimeout(8000)
  await page.setViewportSize({ width, height })
  await s.go('/jalan/jalan-yap-ah-loy')
  await page.getByRole('link', { name: /Kuiz: sejauh mana anda kenal Yap Ah Loy/ }).click()
  const quiz = page.locator('#kuiz')
  await quiz.waitFor()
  await page.waitForTimeout(800)
  const top = (await quiz.boundingBox()).y
  check(`${size}: the street link lands on the quiz`, top >= 0 && top < height, `top ${Math.round(top)}`)
  await s.capture(`${size}-start`, quiz)

  await quiz.getByRole('button', { name: '12 tahun' }).click()
  check(`${size}: a wrong pick can be retried`, await quiz.getByText('Bukan yang itu. Cuba lagi.').isVisible())
  for (const [i, right] of RIGHT.entries()) {
    await quiz.getByRole('button', { name: right, exact: true }).click()
    check(`${size}: fact ${i + 1} is shown`, await quiz.locator('.fact').isVisible())
    if (!i) await s.capture(`${size}-answered`, quiz)
    await quiz.getByRole('button', { name: i < 2 ? 'Soalan seterusnya' : 'Lihat keputusan' }).click()
  }
  check(`${size}: score counts first tries only`, await quiz.getByText('2 daripada 3 betul pada cubaan pertama.').isVisible())
  check(`${size}: the plate is collected`, await quiz.getByText('Papan tanda dikumpul: 1/').isVisible())
  await s.capture(`${size}-result`, quiz)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  check(`${size}: no sideways scroll`, overflow <= 0, `${overflow}px`)

  await quiz.getByRole('link', { name: 'Seterusnya: P. Ramlee' }).click()
  await page.getByRole('heading', { name: 'Kenal P. Ramlee?' }).waitFor()
  check(`${size}: the next quiz starts at question 1`, await quiz.getByText('1/3').isVisible())
  await page.reload({ waitUntil: 'networkidle' })
  for (const right of ['Pulau Pinang', 'Jalan Parry', 'Penarek Becha']) {
    await quiz.getByRole('button', { name: right, exact: true }).click()
    await quiz.locator('.shopbtn').click()
  }
  check(`${size}: the first plate survives a reload`, await quiz.getByText('Papan tanda dikumpul: 2/').isVisible())

  await s.go('/')
  const row = page.locator('.stories')
  check(`${size}: no story ring for a tokoh without a persona`, (await row.getByRole('button', { name: /saloma/i }).count()) === 0)
  check(`${size}: P. Ramlee has a story ring`, (await row.getByRole('button', { name: /ramlee/i }).count()) === 1)
  await page.getByRole('button', { name: /kuiz hari ini/ }).click()
  const story = page.getByRole('dialog', { name: 'Story' })
  await story.locator('.poll button').first().click()
  check(`${size}: the daily quiz marks one right answer`, (await story.locator('.poll .ok').count()) === 1)
  await s.capture(`${size}-daily`)
  await story.getByRole('link', { name: /Kuiz penuh/ }).click()
  await quiz.waitFor()
  check(`${size}: the daily quiz opens the full one`, !(await story.isVisible()))
}

const page = await s.newVisitor()
await s.go('/tokoh/saloma')
check('no quiz for a tokoh without a persona', (await page.locator('#kuiz').count()) === 0)
await s.go('/tokoh/yapahloy')
await page.getByRole('button', { name: /🌐/ }).click()
check('the quiz follows the language', await page.getByRole('heading', { name: 'Know Yap Ah Loy?' }).isVisible())
await s.capture('english', page.locator('#kuiz'))
await s.close()
finish()
