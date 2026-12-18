// Episode signup posts to Gumroad's follow form, at desktop (aside) and phone (end of the feed) widths.
// Gumroad is intercepted and fulfilled locally, so no email ever leaves the machine.
import { session, check, finish } from '../bin/drive.mjs'

const ACTION = 'https://gumroad.com/follow_from_embed_form'
const SELLER = '7354078444716'
const DONE = 'Semak e-mel anda untuk sahkan langganan.'

for (const [vp, viewport] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const s = await session(`episode-signup-${vp}`, { viewport })
  const page = s.page
  const posts = []
  const external = []
  await page.context().route('https://gumroad.com/**', (route) => {
    const r = route.request()
    posts.push({ method: r.method(), url: r.url(), body: r.postData() ?? '' })
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>gumroad stand-in</p>' })
  })
  page.context().on('request', (r) => /gumroad\.com/.test(new URL(r.url()).hostname) && !r.url().startsWith(ACTION) && external.push(r.url()))

  await s.go('/')
  const form = page.locator('form.signup:visible')
  check(`${vp} exactly one visible signup form`, (await form.count()) === 1, `visible=${await form.count()} total=${await page.locator('form.signup').count()}`)
  check(`${vp} form posts to Gumroad in a new tab`, (await form.getAttribute('action')) === ACTION && (await form.getAttribute('method')) === 'post' && (await form.getAttribute('target')) === '_blank')
  check(`${vp} hidden seller_id`, (await form.locator('input[type=hidden][name=seller_id]').inputValue()) === SELLER)
  const email = form.getByLabel('Dapatkan e-mel bila episod Jalan Malaysia baharu keluar.')
  check(`${vp} email input is labelled and required`, (await email.getAttribute('type')) === 'email' && (await email.evaluate((e) => e.required)))
  await form.scrollIntoViewIfNeeded()
  await s.capture('form', form.locator('xpath=..'))

  await form.getByRole('button', { name: 'Beritahu saya' }).click()
  check(`${vp} empty email is blocked before posting`, posts.length === 0 && (await email.evaluate((e) => !e.validity.valid)))

  const addr = `verify+${vp}@example.com`
  await email.fill(addr)
  const popup = page.context().waitForEvent('page')
  await form.getByRole('button', { name: 'Beritahu saya' }).click()
  await (await popup).waitForLoadState()
  const body = new URLSearchParams(posts[0]?.body ?? '')
  check(`${vp} one POST to the follow form`, posts.length === 1 && posts[0].method === 'POST' && posts[0].url === ACTION, JSON.stringify(posts))
  check(`${vp} posted seller_id and email`, body.get('seller_id') === SELLER && body.get('email') === addr, posts[0]?.body)

  const done = page.getByText(DONE).locator('visible=true')
  await done.waitFor()
  check(`${vp} confirmation replaces the form`, (await done.isVisible()) && (await page.locator('form.signup:visible').count()) === 0)
  await s.capture('confirmed', done.locator('xpath=..'))

  await s.go('/')
  check(`${vp} confirmation persists after reload`, (await done.count()) === 1 && (await page.locator('form.signup:visible').count()) === 0)
  await s.capture('reloaded')
  check(`${vp} no other gumroad requests`, external.length === 0, external.join(' '))
  await s.close()
}
finish()
