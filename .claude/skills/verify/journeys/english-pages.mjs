// The English street pages: language, links, the BM/EN button and the history that crawlers read.
import { session, check, finish, URL_ } from '../bin/drive.mjs'
const s = await session('english-pages')
let page = s.page
const lang = () => page.locator('html').getAttribute('lang')
const path = () => { const u = new URL(page.url()); return u.pathname + u.search }

const html = await (await fetch(URL_ + '/en/jalan/jalan-p-ramlee')).text()
check('server HTML is English', /<html lang="en"/.test(html) && html.includes('Who was P. Ramlee?') && !html.includes('Siapa P. Ramlee?'))
check('server HTML has the old photo', /street-history" hidden[\s\S]*\/img\/ramlee-sign\.jpg/.test(html))
check('server HTML has three alternates', (html.match(/<link rel="alternate" hrefLang=/gi) ?? []).length === 3)
const root = await fetch(URL_ + '/en', { redirect: 'manual' })
check('/en goes to the English street list', root.status === 301 && root.headers.get('location')?.endsWith('/en/jalan'), `${root.status} ${root.headers.get('location')}`)
check('an unknown English street is a 404', (await fetch(URL_ + '/en/jalan/tiada')).status === 404)

await s.go('/en/jalan/jalan-p-ramlee')
check('the history is hidden at first', !(await page.locator('.street-history').isVisible()))
await s.capture('street-en')
await page.getByRole('button', { name: 'Then' }).click()
check('Then shows the history and hides the photo', await page.locator('.street-history').isVisible() && !(await page.locator('.street-tools').isVisible()))
await s.capture('street-en-then')
await page.getByRole('link', { name: 'Tun Razak' }).last().click()
await page.waitForURL('**/en/jalan/jalan-tun-razak')
check('a nearby street stays in English', await lang() === 'en')

await page.getByRole('button', { name: /Switch language/ }).or(page.getByRole('button', { name: /BM/ })).filter({ visible: true }).first().click()
await page.waitForURL(/:\d+\/jalan\/jalan-tun-razak$/)
check('BM opens the Malay URL', await lang() === 'ms' && await page.getByRole('heading', { name: 'Siapa Tun Razak?' }).isVisible())
await page.getByRole('button', { name: /EN/ }).filter({ visible: true }).first().click()
await page.waitForURL('**/en/jalan/jalan-tun-razak')
check('EN opens the English URL', await page.getByRole('heading', { name: 'Who was Tun Razak?' }).isVisible())

await s.go('/en/jalan?city=Ipoh')
check('the English list keeps the city', path() === '/en/jalan?city=Ipoh' && await page.getByRole('combobox', { name: 'City' }).inputValue() === 'Ipoh')
await s.capture('list-en')
await s.go('/en/tentang')
check('about page in English', await page.getByRole('heading', { level: 1, name: 'About Jalan Malaysia' }).isVisible())

page = await s.newVisitor()
await page.setViewportSize({ width: 390, height: 844 })
await s.go('/jalan/jalan-p-ramlee')
check('a new visitor still gets Malay', await lang() === 'ms' && await page.getByRole('heading', { name: 'Siapa P. Ramlee?' }).isVisible())
await s.capture('street-ms-mobile')
await s.go('/en/jalan/jalan-yap-ah-loy')
await s.capture('street-en-mobile')
await s.close()
finish()
