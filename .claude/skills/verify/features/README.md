# streetgram verification map

This directory is the maintained source for verifying what visitors and the admin can do on streetgram. Read this index before driving the app, then use the matching feature file as the recipe. Launch, doctor, drive and cleanup are in [../SKILL.md](../SKILL.md).

## Baseline preconditions

- A fresh instance from `.claude/skills/verify/bin/sgv up`. Its local R2 starts empty: no pending or approved photos, no `config/links.json`, no `sync/reels.json` and no reel MP4s.
- `sgv doctor RUN_ID` reports all `ok`.
- The app's content is whatever `src/data/*.ts` holds in the checkout. Street slugs: `jalan-yap-ah-loy`, `jalan-p-ramlee` and `jalan-tun-razak` are released. `jalan-tun-h-s-lee`, `jalan-tun-tan-cheng-lock` and `jalan-raja-chulan` are coming soon. Tokoh handles: `yapahloy`, `p.ramlee`, `tunrazak`. Outside the code (agent names, feed rows, `npc/` R2 keys, issue labels) a tokoh is its UUID in `src/data/tokoh.ts`; the slugs `yap`, `ramlee`, `razak` stay in the code and in admin `?tokoh=`.
- Never drive an instance this run did not start. The user's `npm run dev` on port 3000 is off limits.

## Driving conventions

- Every journey starts from the baseline unless its preconditions say otherwise. After a journey changes state, use a new instance (`down`, then `up`) rather than undoing changes by hand.
- Prefer roles, accessible names and labels. The UI defaults to Malay, and the names below are the Malay strings.
- A public read that the app caches in the browser must be checked from `s.newVisitor()`. `/api/reels` is cached for 60 s, and the site-data fetch is also memoised for each page load. `/api/photos?street=` is `no-cache`, so check it in the same browser to catch a regression.
- Run browser actions through `sgv drive RUN_ID <journey.mjs>` with `bin/drive.mjs`.
- Read local R2 only through `r2.ls`/`r2.get` (or `sgv r2`), and only to confirm side effects.

## Proof and skip reporting

- Capture the user action and the resulting state with `s.capture()` before and after, scoped to the relevant region where that helps.
- Mutation proof includes a second, read-only view: R2 metadata or bytes, or a page loaded by a new visitor.
- Record the feature ID and entry point with every artifact. The evidence folder name is the feature, and step names say which entry point was used.
- If a path can't be reached, report the command you tried and the precondition that wasn't met. Do not report a skipped entry point as verified through a different one.
- Local dev does not exercise Turnstile (unless its keys are set), Cloudflare Access, the Street View embed (unless `VITE_GMAPS_EMBED_KEY` is set) or production caching. Say so when a claim depends on them.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behaviour, then uses exactly these four H2 sections in order: `Sub-features`, `How to get to it (user POV)`, `Driving it with Playwright (sgv drive)`, and `Gotchas`. Keep implementation details out unless a trap depends on them.

## Features

- [Street photo upload and review](./photo-upload.md): upload on a street page, hidden while pending, admin approve or reject, then public with credit. **Proven journey:** `journeys/photo-upload.mjs`.
- [Reel playback](./reel-playback.md): native video dialog from the feed, profile, street page and Reels gallery, with gallery next/previous and the error state. Spot-checked 2026-12-15: profile open, playback, range 206, close, error state, private 404. No journey script yet.
- [Feed, stories and quiz](./feed-stories.md): the home feed, story viewer, daily Teka Jalan quiz, For you / Following tabs, follow and language toggle. Spot-checked 2026-12-15: which language button is visible at 1280 and 390 px, and the quiz ring. No journey script yet.
- [Admin Terbit links](./admin-terbit.md): saving YouTube and Gumroad links without a deploy, how they show in the Shop, and the YouTube sync button. Written from the code, never driven. The Shop layout itself (signboard, shelves, price tags, one Gumroad link per comic, `?product=` highlight) is driven by `journeys/shop-jalan.mjs`.
- [Street wall and street pages](./street-wall.md): the plate wall, Kini/Dulu cover, upcoming streets and nearby plates. **Journey:** `journeys/shop-jalan.mjs` covers the map pins, the wall (3 open rows, 3 in Menyusul), hover-to-play reels on rows and pins (desktop), and opening a street from a row or pin, at 1280 and 390 px.
