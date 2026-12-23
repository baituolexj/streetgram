# Feed, stories and quiz

The home page is an Instagram-style feed of clearly labelled fictional posts by historical tokoh, each paired with a sourced **SEBENARNYA** fact. The story row shows the live status, by KL time, of each tokoh with a persona and opens a story viewer. A daily **Teka Jalan** quiz asks one question about a tokoh, and each of their profiles has a short quiz. Visitors can follow tokoh, switch to the Following tab and toggle the language between Malay and English. Follows and language persist in the browser.

## Sub-features

- `feed-posts` shows photo posts marked FIKSYEN, each with a SEBENARNYA fact and a source, plus the pinned reel and the pinned product card.
- `story-open` opens a tokoh's story as `role=dialog` named `Story`, with progress bars, a status slide and their status posts. Slides auto-advance every 5 s.
- `story-nav` moves between slides with **Sebelum** / **Seterusnya**, ArrowLeft/ArrowRight, Escape, **Tutup** or a click on the backdrop.
- `quiz` is a three-option poll that changes at midnight KL time (`quizOfTheDay` in `src/data/quiz.ts`). Any pick marks the right answer, shows the sourced fact under **SEBENARNYA** and links to that tokoh's full quiz. Quiz slides do not auto-advance.
- `profile-quiz` is three questions at `#kuiz` on the profile of a tokoh with a persona. A wrong pick can be retried. The last right answer collects the street plate in `localStorage` `sg-kuiz`, and the end links to the next tokoh.
- `follow` uses **Ikuti** on a profile (`aria-pressed`), after which the **Ikuti** tab of the feed shows that tokoh's posts. With nothing followed, the tab shows an empty state with **Terokai Jalan**.
- `notify-upcoming` covers **Beritahu saya** in the aside and the `?` story rings for upcoming tokoh. Both toggle the notify state and show a toast.
- `lang` uses **EN** / **BM** (header button, `aria-label` `Tukar bahasa / Switch language`) or **🌐 EN** / **🌐 BM** (rail button) to switch the interface strings, for example `Untuk anda` ↔ `For you`. The choice persists in `localStorage` `sg-lang`.

## How to get to it (user POV)

- Open `/`, or press **Utama** in the rail or tab bar.
- Story rings run along the top of the feed. The quiz ring is labelled **Jalan Siapa? / kuiz hari ini**.
- Follow from a profile, reached from a post header handle such as `yapahloy`, or from `/tokoh/<uuid>`. Existing `/tokoh/<handle>` links also work.
- The language button is in the header on mobile widths and the rail on desktop.

## Driving it with Playwright (sgv drive)

Preconditions:

- A fresh instance and a fresh browser context (no `sg-follow` / `sg-lang` in `localStorage`).
- Statuses depend on the KL hour. The context's timezone is `Asia/Kuala_Lumpur`, so record the hour in a note when asserting a status label.

- **Feed renders.** `s.go('/')`. The level-1 heading is `Kalau mereka hidup hari ini?`, `getByRole('tab', { name: 'Untuk anda' })` has `aria-selected=true`, and at least one `article.post` contains `SEBENARNYA`.
- **Open story.** Click `page.locator('.stories button.st').first()`. `getByRole('dialog', { name: 'Story' })` is visible. Then `getByRole('button', { name: 'Seterusnya' })` advances the filled `.bars i.on` count by one, and Escape closes the dialog.
- **Quizzes.** Run `journeys/tokoh-quiz.mjs`. For the daily quiz, click `getByRole('button', { name: /kuiz hari ini/ })` and any `.poll button` in the dialog; exactly one option gets the class `ok`.
- **Following, empty.** Click `getByRole('tab', { name: 'Ikuti' })`. The text `Belum ada tokoh yang diikuti.` and the link `Terokai Jalan` show.
- **Follow.** `s.go('/tokoh/yapahloy')`, then click `getByRole('button', { name: 'Ikuti' })`. It shows `Diikuti ✓` with `aria-pressed=true`. Go back to `/`, choose the `Ikuti` tab, and only Yap Ah Loy's posts are listed. After `page.reload()` the follow persists.
- **Language.** At the default 1280 px, click `getByRole('button', { name: /🌐/ })` (the rail button). At a phone viewport (`session('…', { viewport: { width: 390, height: 844 } })`), click `getByRole('button', { name: 'Tukar bahasa / Switch language' })` instead. The tab reads `For you` and the nav reads `Home`. After a reload it is still English. Click again to get Malay back.
- **Proof.** Capture the feed, the open story, the quiz before and after a pick, the empty and filled Following tab, and the page in both languages.

## Gotchas

- Status stories auto-advance after 5 s and close after the last slide. Assert promptly, or open the quiz, which doesn't auto-advance.
- Both language buttons are always in the DOM, but only one is visible: the rail `🌐` button at 1280 px, and the header button with the `aria-label` at 390 px (checked 2026-12-15). Clicking the hidden one times out. The rail button has no `aria-label`, so its accessible name changes with the language (`🌐 EN` ↔ `🌐 BM`); match it by `/🌐/`.
- Follow, notify and language state live in `localStorage`. A reused context carries them over, so use `s.newVisitor()` for a clean state.
- `Ikuti` is both the profile follow button and the feed tab. Scope by role: `button` on the profile, `tab` on the feed.
