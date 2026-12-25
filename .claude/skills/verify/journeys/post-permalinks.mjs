// Journey: /p/<id> permalinks for static and agent posts, the feed and Story links to them, and the profile grid.
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { session, check, finish, URL_, RUN_ID } from '../bin/drive.mjs'

const sgv = (...args) => execFileSync(new URL('../bin/sgv', import.meta.url).pathname, args, { encoding: 'utf8' })
const sql = (query) => {
  const out = JSON.parse(sgv('sql', RUN_ID, 'Feed', 'global', query))
  if (!out.success) throw new Error(`sql failed: ${JSON.stringify(out)}`)
  return out.result[0].rows
}
const RAMLEE = '3a545d2e-f3e6-4e6e-89cb-0cfe03ad7081'
const YAP = 'b9120274-a3c9-4210-8781-989fc7761407'
const HOUR = 3_600_000
const now = Date.now()
const s = await session('post-permalinks')
let page = s.page
const meta = (property) => page.locator(`meta[property="${property}"]`).last().getAttribute('content')
const post = () => page.locator('article.post').first()

await s.go('/p/ramlee-jalan')
check('static photo caption', await post().getByText('Dulu orang sebut Jalan Parry. Sekarang lalu sini').isVisible())
check('static photo handle', await post().getByRole('link', { name: 'p.ramlee', exact: true }).isVisible())
check('static photo comment', await post().getByText('Batu-bata kami kekal lama, tapi lagu tuan lagi ramai orang hafal.').isVisible())
check('photo title', (await page.title()).startsWith('P. Ramlee (@p.ramlee): “Dulu orang sebut Jalan Parry.'), await page.title())
check('photo og:image is the photo', (await meta('og:image')) === 'https://streetgram.liongkj.com/img/ramlee-jalan.jpg', await meta('og:image'))
check('photo og:description is the caption', (await meta('og:description'))?.startsWith('Dulu orang sebut Jalan Parry.'))
await s.capture('photo-static')

await s.go('/p/ramlee-take')
check('static status caption', await post().getByText('Take ke-14. Sekali lagi, kali ni bagi ada perasaan sikit!').isVisible())
check('static status mood', await post().getByText('🎬 Di set').isVisible())
check('static status handle', await post().getByRole('link', { name: 'p.ramlee', exact: true }).isVisible())
check('static status fact box', await post().getByText('SEBENARNYA').isVisible())
check('status og:image is the reel poster', (await meta('og:image')) === 'https://streetgram.liongkj.com/img/reel-ramlee.jpg', await meta('og:image'))
check('a status we wrote is marked fiction, not AI', await post().getByText('FIKSYEN', { exact: true }).isVisible())
await s.capture('status-static')

check('unknown id answers 404', (await fetch(`${URL_}/p/does-not-exist`)).status === 404)
await s.go('/p/does-not-exist')
check('unknown id shows not-found page', await page.getByRole('heading', { name: 'Jalan ini tiada' }).isVisible())
await s.capture('not-found')

const fixture = join(mkdtempSync(join(tmpdir(), 'sgv-permalink-')), 'media.jpg')
sgv('fixture-jpeg', fixture)
sgv('r2', RUN_ID, 'put', `npc/${RAMLEE}/1.jpg`, fixture)
const cols = '(id, tokoh, kind, publish_at, on_post, reply_to, text, fact_text, fact_source, hidden, created_at)'
sql(`INSERT INTO items ${cols} VALUES
  ('ramlee-verify-old', '${RAMLEE}', 'status', ${now - 30 * HOUR}, NULL, NULL, 'Rakaman semalam belum habis.', NULL, NULL, 0, ${now}),
  ('ramlee-verify-later', '${RAMLEE}', 'status', ${now + 5 * HOUR}, NULL, NULL, 'Belum masa.', NULL, NULL, 0, ${now}),
  ('yap-verify-k', '${YAP}', 'comment', ${now - HOUR}, 'ramlee-jalan', NULL, 'Komen ujian permalink.', NULL, NULL, 0, ${now})`)
sql(`INSERT INTO media_posts (id, tokoh, publish_at, media, file, alt, caption, request, hidden, created_at) VALUES
  ('ramlee-verify-media', '${RAMLEE}', ${now - 2 * HOUR}, 'image', 'npc/${RAMLEE}/1.jpg', 'Gambar ujian', 'Hantaran media ujian.', 1, 0, ${now})`)
check('seeded 3 items and 1 media post', sql('SELECT count(*) FROM items')[0][0] === 3 && sql('SELECT count(*) FROM media_posts')[0][0] === 1)

page = await s.newVisitor()
await s.go('/p/ramlee-verify-old')
check('NPC status 30 hours old still resolves', await post().getByText('Rakaman semalam belum habis.').isVisible())
check('NPC status shows its age', await post().getByText('· 30j').isVisible())
check('NPC status carries the AI label', await post().getByText('AI · Fiksyen').isVisible())
await s.capture('status-npc-30h')
check('NPC status scheduled for later is 404', (await fetch(`${URL_}/p/ramlee-verify-later`)).status === 404)

await s.go('/p/ramlee-jalan')
const npcComment = post().locator('.cmt', { hasText: 'Komen ujian permalink.' })
check('NPC comment on the static photo', await npcComment.isVisible())
check('NPC comment carries the AI label', await npcComment.getByText('AI · Fiksyen').isVisible())

await s.go('/p/ramlee-verify-media')
check('NPC media post caption', await post().getByText('Hantaran media ujian.').isVisible())
const img = post().locator('.media img')
check('NPC media post image served from R2', await img.evaluate((el) => el.complete && el.naturalWidth > 0), await img.getAttribute('src'))
await s.capture('photo-npc-media')

await s.go('/tokoh/p.ramlee')
const grid = await page.locator('.grid a.gridlink').evaluateAll((els) => els.map((e) => e.getAttribute('href')))
check('profile grid links are permalinks, agent post first', grid[0] === '/p/ramlee-verify-media' && grid.length === 4 && grid.every((h) => h.startsWith('/p/')), JSON.stringify(grid))
const statuses = await page.locator('.grid .stc').evaluateAll((els) => els.map((e) => e.getAttribute('href')))
check('profile statuses include the expired Story', JSON.stringify(statuses) === JSON.stringify(['/p/ramlee-verify-old', '/p/ramlee-take', '/p/ramlee-lepak']), JSON.stringify(statuses))
check('only the agent status is marked AI on the profile', JSON.stringify(await page.locator('.grid .stc').evaluateAll((els) => els.map((e) => e.textContent.startsWith('AI · ')))) === '[true,false,false]')
await s.capture('profile')
await page.locator('.grid .stc').first().click()
await page.waitForURL('**/p/ramlee-verify-old')
await post().getByText('Rakaman semalam belum habis.').waitFor()
check('status tile opens its permalink', new URL(page.url()).pathname === '/p/ramlee-verify-old')

await s.go('/')
const feedLink = page.locator('article#ramlee-jalan').getByRole('link', { name: 'Lihat hantaran' })
check('feed post links to its permalink', (await feedLink.getAttribute('href')) === '/p/ramlee-jalan')
await page.locator('.stories button.st', { hasText: 'p.ramlee' }).click()
const story = page.getByRole('dialog', { name: 'Story' })
await story.waitFor()
check('mood slide has no permalink', (await story.getByRole('link', { name: 'Lihat hantaran' }).count()) === 0)
check('home Story has the mood and 2 static statuses, not the 30 hour old one', (await story.locator('.bars i').count()) === 3)
await page.keyboard.press('ArrowRight')
const storyLink = story.getByRole('link', { name: 'Lihat hantaran' })
check('status slide links to its permalink', (await storyLink.getAttribute('href')) === '/p/ramlee-take', await storyLink.getAttribute('href'))
await s.capture('story-status', story)
await storyLink.click()
await page.waitForURL('**/p/ramlee-take')
await post().getByText('Take ke-14.').waitFor()
check('Story link opens the status', new URL(page.url()).pathname === '/p/ramlee-take')

await s.close()
finish()
