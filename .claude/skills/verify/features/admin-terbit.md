# Admin Terbit links

In `/admin` → **Terbit**, the admin can publish without a deploy. They set a YouTube Short link for each tokoh, which wins over the hourly sync, and Gumroad links for the comic and the quiz cards. They can also run the YouTube sync immediately. The links are saved to R2 and reach visitors through `/api/reels` within a minute. The Shop shows **Beli di Gumroad ↗** for a product only when it has a valid link.

## Sub-features

- `terbit-load` shows the Terbit panel after a successful token load. Each tokoh has a field labelled `YouTube · <name>`, and there are fields `Gumroad · Ada Kerja Tak?` and `Gumroad · Jalan Siapa? kad`.
- `terbit-save` uses **Simpan** to store the links in R2 at `config/links.json`. The message reads `Disimpan. Laman dikemas kini dalam 1 minit.`
- `terbit-validate` rejects a non-YouTube or non-Gumroad URL with `Gagal: not a YouTube link: …` or `Gagal: not a Gumroad product link: …`, and stores nothing.
- `terbit-clear` removes a link when its field is emptied, falling back to the sync or the build default.
- `shop-links` makes the Shop use the saved Gumroad links. The comic falls back to the published listing. The cards show `Jualan akan dibuka tidak lama lagi.` until a link is saved.
- `terbit-sync` runs **Segerak YouTube sekarang**, which fetches the channel's public feed and reports `Segerak siap: N Shorts dipadankan.`

## How to get to it (user POV)

- The admin opens `/admin`, enters **Token admin**, presses **Muat** and scrolls to **Terbit**.
- Visitors see the effect in **Kedai** (`/kedai`, `/kedai?product=cards`) and in the pinned reel or YouTube link on the feed and profiles.

## Driving it with Playwright (sgv drive)

Preconditions:

- A fresh instance, with no `config/links.json` in R2.
- Network access to youtube.com for `terbit-sync` only.

- **Baseline shop.** In a new visitor, `s.go('/kedai?product=cards')`: the text `Jualan akan dibuka tidak lama lagi.` shows and there is no `Beli di Gumroad` link. `s.go('/kedai')`: `getByRole('link', { name: /Beli di Gumroad/ })` has the href `https://baituolexj.gumroad.com/l/zgsgqn`.
- **Load.** `s.go('/admin')`, fill `getByLabel('Token admin')` with `TOKEN`, then click `Muat`. `getByRole('heading', { name: 'Terbit' })` and `getByLabel('Gumroad · Jalan Siapa? kad')` appear.
- **Reject bad input.** Fill the cards field with `https://example.com/x` and click `getByRole('button', { name: 'Simpan' })`. The text `Gagal: not a Gumroad product link: https://example.com/x` shows and `r2.ls('config/')` is empty.
- **Save.** Fill it with `https://baituolexj.gumroad.com/l/sgvtest`, then Simpan. The text `Disimpan. Laman dikemas kini dalam 1 minit.` shows. `r2.get('config/links.json')` parses to JSON with `shop.cards` set to that URL.
- **Visitor sees it.** In a new visitor, `s.go('/kedai?product=cards')`: `getByRole('link', { name: /Beli di Gumroad/ })` has the href `https://baituolexj.gumroad.com/l/sgvtest`, and `fetch(URL_ + '/api/reels')` JSON has the same `shop.cards`.
- **YouTube link.** Fill `getByLabel('YouTube · Yap Ah Loy')` with a `https://www.youtube.com/shorts/<id>` URL, then Simpan. `/api/reels` shows it under `reels.yapahloy`.
- **Clear.** Empty the cards field and Simpan. In a new visitor the cards page goes back to `Jualan akan dibuka tidak lama lagi.`
- **Sync (network).** Click `Segerak YouTube sekarang`. The message matches `/Segerak siap: \d+ Shorts dipadankan\./` and `r2.ls('sync/')` lists `sync/reels.json`. Without network the message starts with `Gagal:`. Report that as unreachable, not as a pass.
- **Proof.** Capture the Terbit panel before and after the save and after the error, plus the Shop page for a new visitor before and after.

## Gotchas

- `/api/reels` is browser-cached for 60 s, and the site data is fetched once per page load. Check from `s.newVisitor()`.
- `VITE_GUMROAD_*` in `.env` change the build defaults. A verify run uses whatever `.env` the checkout has, so note it if one exists.
- The draft cards URL `…/l/tkpuoz` is deliberately ignored as a build default (preview only). Only a link saved in Terbit enables cards checkout.
- The sync makes a live request to youtube.com and changes which reel the feed pins. Run it last, or on a dedicated instance.
