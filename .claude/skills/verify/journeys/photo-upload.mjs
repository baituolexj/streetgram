// Journey: crowdsourced street photo, upload → hidden while pending → admin approve → public with credit,
// plus a second upload that admin rejects. Feature map: features/photo-upload.md
// Run: .claude/skills/verify/bin/sgv drive RUN .claude/skills/verify/journeys/photo-upload.mjs
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { session, r2, check, finish, URL_, TOKEN, RUN_ID } from '../bin/drive.mjs'

const STREET = 'jalan-yap-ah-loy'
const CREDIT = `SGV ${RUN_ID}`
const s = await session('photo-upload')
let page = s.page
const fixture = join(s.dir, 'fixture.jpg')
execFileSync(join(process.env.SGV_BIN, 'sgv'), ['fixture-jpeg', fixture])
const hasExif = (b) => Buffer.from(b).includes(Buffer.from('Exif\0\0')) || Buffer.from(b).includes(Buffer.from('SGVCamMake'))
check('fixture carries EXIF camera + GPS tags', hasExif(readFileSync(fixture)))

async function upload(credit, year) {
  await s.go(`/jalan/${STREET}`)
  const form = page.locator('form.up')
  await form.locator('input[type=file]').setInputFiles(fixture)
  await form.getByRole('img', { name: 'Pratonton' }).waitFor()
  await form.getByLabel('Tahun (anggaran)').fill(year)
  await form.getByLabel('Nama untuk kredit').fill(credit)
  const send = form.getByRole('button', { name: 'Hantar untuk semakan' })
  check('submit disabled before consent', await send.isDisabled())
  await form.getByRole('checkbox').check()
  await s.capture('upload-filled', form)
  const [resp] = await Promise.all([page.waitForResponse((r) => r.url().endsWith('/api/uploads')), send.click()])
  check('POST /api/uploads returns 202', resp.status() === 202, `got ${resp.status()}`)
  await form.getByRole('status').filter({ hasText: 'Terima kasih!' }).waitFor()
  await s.capture('upload-sent', form)
}

// 1. Baseline: street page renders and has no approved photos.
await s.go(`/jalan/${STREET}`)
check('street page heading', await page.getByRole('heading', { level: 1, name: 'Jalan Yap Ah Loy' }).isVisible())
check('empty real-photo state', await page.getByText('Belum ada foto sebenar untuk jalan ini.').isVisible())
await s.capture('street-before')

// 2. Upload through the real form.
await upload(CREDIT, '1960-an')
const pending = (await r2.ls(`pending/${STREET}/`)).filter((o) => o.meta.credit === CREDIT)
check('one pending object in R2 with form metadata', pending.length === 1 && pending[0].meta.year === '1960-an' && pending[0].meta.licence === 'CC BY-SA 4.0', JSON.stringify(pending))
const stored = pending[0] && (await r2.get(pending[0].key))
check('stored bytes have EXIF/GPS stripped', !!stored && !hasExif(stored), stored ? `${stored.length} bytes` : 'missing')

// 3. Pending is not public: anonymous key fetch 404, street page still empty.
const anon = await fetch(`${URL_}/api/photos?key=${encodeURIComponent(pending[0]?.key ?? '')}`)
check('pending photo 404 without admin token', anon.status === 404, `got ${anon.status}`)
await s.go(`/jalan/${STREET}`)
check('street page still empty while pending', await page.getByText('Belum ada foto sebenar untuk jalan ini.').isVisible())

// 4. Admin: wrong token rejected, right token lists the upload, approve it.
await s.go('/admin')
await page.getByLabel('Token admin').fill('wrong-token')
await page.getByRole('button', { name: 'Muat' }).click()
check('wrong admin token shows error', await page.getByText('unauthorised').waitFor({ timeout: 5000 }).then(() => true, () => false))
await page.getByLabel('Token admin').fill(TOKEN)
await page.getByRole('button', { name: 'Muat' }).click()
await page.getByRole('heading', { name: 'Semakan gambar' }).waitFor()
check('admin note says EXIF is already stripped', await page.getByText('sudah dibuang secara automatik semasa muat naik').isVisible())
const card = page.locator('.post').filter({ hasText: CREDIT })
await card.locator('.media img').waitFor()
check('admin queue shows the upload with preview', await card.locator('.media img').evaluate((i) => i.naturalWidth > 0))
await s.capture('admin-queue')
await card.getByRole('button', { name: 'Lulus' }).click()
await card.waitFor({ state: 'detached' })
await s.capture('admin-approved')

const approved = (await r2.ls(`approved/${STREET}/`)).filter((o) => o.meta.credit === CREDIT)
check('R2 moved object to approved/ with approved timestamp', approved.length === 1 && !!approved[0].meta.approved, JSON.stringify(approved))
check('pending/ no longer has it', (await r2.ls(`pending/${STREET}/`)).every((o) => o.meta.credit !== CREDIT))

// 5. The same browser that loaded the empty list in step 3 sees it on the next load.
const resized = []
page.on('response', (r) => r.url().includes('/api/photos?key=approved') && resized.push(r))
await s.go(`/jalan/${STREET}`)
const fig = page.locator('.rphotos figure').filter({ hasText: CREDIT })
await fig.waitFor()
check('caption shows credit, year, licence', /SGV .*· 1960-an · CC BY-SA 4\.0/.test(await fig.locator('figcaption').innerText()))
// The <img> is loading="lazy": bring it into view before judging it.
await fig.scrollIntoViewIfNeeded()
const img = fig.locator('img')
check('approved image renders', await img.evaluate((i) => new Promise((ok) => (i.complete ? ok(i.naturalWidth > 0) : i.addEventListener('load', () => ok(i.naturalWidth > 0), { once: true }))), { timeout: 10000 }))
const rr = resized.find((r) => r.url().includes('&w='))
s.note('resized-response', rr ? { url: rr.url(), status: rr.status(), contentType: rr.headers()['content-type'] } : null)
check('resized variant served via Images (avif/webp)', !!rr && rr.status() === 200 && /image\/(avif|webp)/.test(rr.headers()['content-type']), rr ? `${rr.status()} ${rr.headers()['content-type']}` : 'no &w= request')
await s.capture('street-after')

// 6. Reject path: a second upload is deleted, never published.
const REJECT = `${CREDIT} tolak`
await upload(REJECT, '2020')
page = await s.newVisitor()
await s.go('/admin')
await page.getByLabel('Token admin').fill(TOKEN)
await page.getByRole('button', { name: 'Muat' }).click()
const rcard = page.locator('.post').filter({ hasText: REJECT })
await rcard.waitFor()
await rcard.getByRole('button', { name: 'Tolak' }).click()
await rcard.waitFor({ state: 'detached' })
const all = [...(await r2.ls('pending/')), ...(await r2.ls('approved/'))]
check('rejected upload deleted from R2', all.every((o) => o.meta.credit !== REJECT))
await s.go(`/jalan/${STREET}`)
await page.locator('.rphotos figure').first().waitFor()
check('rejected upload not on street page', !(await page.getByText(REJECT).count()))
await s.capture('street-after-reject')

await s.close()
finish()
