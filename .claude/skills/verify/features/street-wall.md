# Street wall and street pages

`/jalan` is a wall of blue street plates. Released streets are in colour; coming-soon streets are greyed out and show their old colonial name. Tapping a plate zooms into that street's page. A released street page has a **KINI / DULU** cover (now vs. then), names the tokoh the street is named after with a link to their profile, and lists approved visitor photos, the upload form, the posts and reel on that street, and nearby plates. A coming-soon street shows **Jalan ini menyusul** with the upload form.

## Sub-features

- `wall` heading **Jalan**, with the note `3 daripada 6 jalan dibuka` (it changes as `src/data/streets.ts` changes) and one link per street. Coming-soon streets have the class `lock` and a caption like `Dulu HIGH STREET · menyusul`.
- `wall-open` makes clicking a plate run the zoom animation and navigate to `/jalan/<slug>`.
- `cover-toggle` uses the **Kini** / **Dulu** buttons (`aria-pressed`) to swap the halves. Dulu shows the archival photo with credit and licence link, or the invitation text when there is none.
- `named-after` is the link **Dinamakan sempena <tokoh>**, which goes to `/tokoh/<uuid>`.
- `street-grid` holds a reel tile plus post tiles linking to `/p/<post-id>`.
- `nearby` plates link to the neighbouring streets.
- `street-soon` shows a coming-soon page with the old name and the upload form.
- `street-404` handles an unknown slug: the root not-found page, **Jalan ini tiada**.

## How to get to it (user POV)

- Press **Jalan** in the rail or tab bar, or go to `/jalan`.
- The **📍 Jalan …** link in a feed post header or the reel card.
- A profile's plate or its **⚑ JALAN** tab.
- **Jalan berdekatan** plates on another street page.

## Driving it with Playwright (sgv drive)

Preconditions:

- A fresh instance. No Maps key is needed: without `VITE_GMAPS_EMBED_KEY` the KINI half shows a stand-in image and the note `Gambar sementara. Street View langsung akan dipaparkan di sini.`

- **Wall.** `s.go('/jalan')`. The heading is `Jalan`. `page.locator('.wall a.wcell')` has 3 open-street rows (photo, plate, tokoh), and the **Menyusul** list `.wsoon a.wcell.lock` has 3 grey plates with their old names.
- **Open by plate.** Click the `a.wcell` that contains the text `Dinamakan sempena Yap Ah Loy`, then `page.waitForURL('**/jalan/jalan-yap-ah-loy')`. The heading is `Jalan Yap Ah Loy`.
- **Cover.** `getByRole('button', { name: 'Kini' })` has `aria-pressed=true`. Click `getByRole('button', { name: 'Dulu' })`: `getByRole('img', { name: 'Jalan Yap Ah Loy dahulu' })` is visible, and the credit link `Domain awam` points to Wikimedia Commons.
- **Named after.** Click `getByRole('link', { name: /Dinamakan sempena Yap Ah Loy/ })`, then `waitForURL('**/tokoh/b9120274-a3c9-4210-8781-989fc7761407')`. The heading is `Yap Ah Loy`.
- **Nearby.** Back on the street page, the `Jalan berdekatan` plates link to `/jalan/jalan-tun-h-s-lee` and `/jalan/jalan-tun-tan-cheng-lock`.
- **Coming soon.** `s.go('/jalan/jalan-tun-h-s-lee')`. The heading is `Jalan ini menyusul`, the text `HIGH STREET` shows, and `form.up` is present.
- **Unknown.** `s.go('/jalan/no-such-street')`. The heading is `Jalan ini tiada`.
- **Proof.** Capture the wall, the street page in Kini and Dulu, the coming-soon page and the not-found page.

## Gotchas

- Plate clicks are intercepted for the zoom animation, so wait for the URL rather than clicking and asserting immediately. A modifier-click skips the animation.
- The counts on the wall come from `src/data/streets.ts`. Read them from the data when a PR adds a street, rather than hard-coding 6 and 3.
- The KINI half is an iframe only when a Maps key is set at build time. Locally it is usually the stand-in image, so don't claim the Street View embed was verified.
