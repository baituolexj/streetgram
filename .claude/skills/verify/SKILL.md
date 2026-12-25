---
name: verify
description: Launch an isolated local streetgram (TanStack Start on Cloudflare Workers via Vite) and drive its web UI with headless Chromium to prove a change works the way a visitor or the admin would use it. Captures screenshots, ARIA snapshots and local R2 state. Use after changing routes, components, /api handlers, R2 or Images behaviour, or content in src/data, before calling the work done.
---

# Verify streetgram in a real browser

streetgram is a web app. The surface is the browser: the feed (`/`), street pages (`/jalan/:slug`), reels, the shop (`/kedai`) and the admin page (`/admin`). Everything runs locally through `vite dev` with the Cloudflare plugin. That gives local R2 (`UPLOADS`), Cloudflare Images (`IMAGES`) and the rate limiter, with no account and no network needed, except for the YouTube sync.

All commands below run from the repo root. The helper is `.claude/skills/verify/bin/sgv`; set `S=.claude/skills/verify/bin/sgv`. Read [features/README.md](features/README.md) before driving anything, then use the matching feature file as the recipe.

## Launch

```sh
S=.claude/skills/verify/bin/sgv
$S up            # prints RUN_ID=…, URL=http://localhost:31xx, EVIDENCE=…
```

`up` does the following:
- Installs `playwright-core` and its headless Chromium once into `~/.cache/streetgram-verify/tools`, outside the repo, so `package.json` is untouched. It runs `npm ci` if `node_modules` is missing.
- Picks a free port in 3101–3199.
- Starts `vite dev` with [vite.verify.config.ts](vite.verify.config.ts). That config matches `/vite.config.ts` except that Worker state lives in this run's own `~/.cache/streetgram-verify/runs/<RUN_ID>/state`, so it starts empty and never touches the repo's `.wrangler/state`.
- Generates a random `ADMIN_TOKEN` for this run and passes it through the environment (`CLOUDFLARE_INCLUDE_PROCESS_ENV=true`). It does not create or need `.dev.vars`.
- Waits until the instance is **usable**, meaning `GET /` renders streetgram **and** `GET /api/admin/uploads` with the run token returns 200, which proves the Worker, its secrets and R2 are live. A bare "VITE ready" log line comes earlier than that, so don't trust it. A cold start takes about 5–15 s.

`up` leaves the instance running. Two runs side by side are fine because each has its own port, state directory and token. Do not drive the user's own `npm run dev` on port 3000: it has their state and their `.dev.vars`.

## Doctor

Run this first whenever anything looks off. It is read-only.

```sh
$S doctor RUN_ID
```

It checks that the process group is alive and that the port's listener belongs to this run's process group, not some other server. It also checks that `/` renders, the run token is accepted, a wrong token gets 401, local R2 is reachable, the state directory is this run's, and the checkout matches the git revision recorded at launch. A revision mismatch is a WARN: vite hot-reloads code, but restart (`down` + `up`) when server code or `cloudflare.config.ts` changed. Any FAIL means you should not drive this instance; run `down` and then `up`.

Other read-only helpers:
- `$S ls` lists runs and whether each is up.
- `$S env RUN_ID` shows the URL, TOKEN, STATE, LOG and EVIDENCE paths. The server log is in LOG.
- `$S r2 RUN_ID ls [prefix]` prints local R2 objects with their custom metadata, one JSON object per line.
- `$S r2 RUN_ID get KEY [out]` reads one object.
- `$S sql RUN_ID CLASS NAME 'SELECT …'` queries one Durable Object's SQLite through the local explorer, for example `$S sql RUN_ID Feed global 'SELECT id, tokoh FROM items'`. The explorer refuses `_cf_*` tables such as the KV store. A journey reads those with `durable()` from drive.mjs.

## Drive

Journeys are Node scripts that use Playwright through [bin/drive.mjs](bin/drive.mjs):

```sh
$S drive RUN_ID .claude/skills/verify/journeys/photo-upload.mjs
```

A journey looks like this:

```js
import { session, r2, check, finish, URL_, TOKEN, RUN_ID } from '../bin/drive.mjs'
const s = await session('feature-name')   // evidence goes to $EVIDENCE/feature-name/
let page = s.page
await s.go('/jalan/jalan-yap-ah-loy')      // goto + wait for networkidle
check('heading', await page.getByRole('heading', { level: 1, name: 'Jalan Yap Ah Loy' }).isVisible())
await s.capture('street')                  // NN-street.png + NN-street.aria.yml
page = await s.newVisitor()                // fresh context: no HTTP cache, storage or cookies
console.log(await r2.ls('approved/'))      // [{ key, size, meta }]: side effects in local R2
await s.close(); finish()                  // exit 1 if any check failed
```

Put new journeys in `.claude/skills/verify/journeys/<feature>.mjs`. Keep throwaway probes outside the repo. Scripts must be `.mjs`, because the repo's `type: module` does not cover `/tmp`.

Driving rules:
- Use the handles the feature files list: roles and accessible names (`getByRole('button', { name: 'Hantar untuk semakan' })`), labels (`getByLabel('Token admin')`) and the few stable class hooks the map names (`form.up`, `.rphotos figure`). The UI is Malay by default. The browser context is `ms-MY` with Asia/Kuala_Lumpur time, so story statuses follow KL hours.
- Seed preconditions through the user path or the documented tooling, not by writing app internals: `$S seed-reel RUN_ID <handle>` puts a generated 4 s test MP4 into local R2 for that tokoh's reel, and `$S fixture-jpeg OUT.jpg` writes a JPEG carrying EXIF camera and GPS tags.
- Admin actions need the run token: `TOKEN` in drive.mjs, or `$S env RUN_ID`.
- In this machine's zsh, `node`, `npm` and `npx` are wrapper functions that can fail with `FUNCNEST`. `sgv` is bash and avoids them. For ad-hoc commands, use `bash -c '…'`.

### Upgrades across revisions

A migration needs state written by older code. Two variables let `up` do that:
- `SGV_REPO=DIR` runs another checkout, such as an old revision exported with `git archive`.
- `SGV_STATE=DIR` uses a state directory outside the run, so it survives `down` and the next `up` starts on it.

[journeys/tokoh-uuid-migration.sh](journeys/tokoh-uuid-migration.sh) is the worked example. It runs the last slug-based revision (`0cb92ca`, or a revision supplied as the first argument), seeds what the dev fake can't create, then runs this checkout on the same state.

## Evidence

Every proof goes to `~/.cache/streetgram-verify/evidence/<RUN_ID>/<feature>/`, which survives `down`:
- `NN-step.png` (full page) and `NN-step.aria.yml` (ARIA snapshot of the same moment, optionally scoped to a locator). Capture **before and after** each user action, not only the end screen.
- `browser.log`: timestamped console errors, page errors, failed requests and HTTP status ≥ 400. An entry you didn't expect, such as a 401 outside a wrong-token step, needs an explanation before you report success.
- `*.json` notes from `s.note()`, such as the response content type of a resized photo.
- `vite.log` (the server log), copied in by `down`.

Proof standards:
- Use the real user path: the form, the buttons and the visible result. Calling `/api/*` directly only counts as a second, read-only view.
- Check side effects alongside the screen. Use `r2.ls`/`r2.get` for uploads, approvals, links and reels, and confirm metadata and bytes (for example, that EXIF is gone).
- Check that private things stay private from an anonymous request. For example, a pending photo key returns 404 without the token.
- Mock nothing. The only stand-in is the local Workers runtime itself: local R2, the local Images binding (which really transforms to AVIF/WebP) and the local rate limiter.
- Say plainly what local dev does not exercise. Turnstile is off unless `TURNSTILE_SECRET` and `VITE_TURNSTILE_SITE_KEY` are set. Cloudflare Access in front of `/admin` doesn't exist locally. The Street View iframe needs `VITE_GMAPS_EMBED_KEY`; without it a stand-in image shows. The YouTube sync makes a live call to youtube.com.

## Cleanup

```sh
$S down RUN_ID
```

This kills only this run's process group (TERM, then KILL after 10 s), warns if the port still has a listener, copies the server log into the evidence directory, and deletes the run's state directory. The evidence directory is kept. Never `pkill vite` or `pkill node`, because that would kill the user's own dev server and other runs. After a failed or aborted journey, still run `down`, then `up` fresh: journeys assume an empty instance.

To delete old evidence, remove `~/.cache/streetgram-verify/evidence/<RUN_ID>` by hand once it's no longer needed.

## Helpers

- `bin/sgv`: `setup | up | doctor RUN | ls | env RUN | url RUN | drive RUN SCRIPT.mjs | r2 RUN ls|get|put … | sql RUN CLASS NAME QUERY | seed-reel RUN HANDLE | fixture-jpeg OUT.jpg | down RUN`. Running it with no arguments prints usage.
- `bin/drive.mjs`: `session(feature)` → `{ page, newVisitor(), go(path), capture(name, locator?), note(name, data), close() }`, plus `check(name, ok, detail)`, `finish()`, `r2.ls(prefix)`, `r2.get(key)`, `URL_`, `TOKEN` and `RUN_ID`. `durable(cls, name)` opens one Durable Object's SQLite file read-only and returns `{ sql(query, ...params), kv(key), close() }`, or null when that object was never created.
- `journeys/photo-upload.mjs`: a complete, proven journey to copy from.
- `journeys/npc-life.mjs` checks concurrent wakes, independent phone checks, quiet turns and unread comments on fresh state. Run while both agents are available, 09:00–20:00 KL.
- `journeys/npc-feed.mjs`: tokoh agent wakes with the canned dev reply, the AI label, Tun Razak left alone, pause, and hide.
- `journeys/post-permalinks.mjs` opens `/p/<id>` for static photos and statuses, the not-found page, and agent items it seeds with `sgv sql` (a 30-hour-old status, a comment, a media post with an R2 fixture, a future status). It also checks the profile grid, the feed link and the Story link.
- `journeys/episode-signup.mjs` checks the Gumroad episode signup at 1280 and 390 px: one visible form, its action and seller_id, the posted body (Gumroad is intercepted and fulfilled locally), and the confirmation surviving a reload.
- `journeys/tokoh-profiles.mjs` checks UUID links from the feed and street page, handle bookmarks, saved follows and the Following tab.
- `journeys/tokoh-quiz.mjs` plays a profile quiz with a wrong pick, checks the collected plates after a reload, the daily quiz and the story row, at 390, 360 and 1280 px.
- `journeys/tokoh-uuid-migration.sh`: the slug-to-UUID tokoh upgrade from old code to this checkout. Run it directly. It takes about three minutes, because it waits for a legacy agent's alarm.
- `journeys/mamak-worlds.mjs` checks the map on `/mamak` at 1280, 390, 360 and 320 px with a mocked clock (morning, midday, evening, late): fit and signs, who is painted where, a visit between lots without jumps, control across lots, picking close people, the walk home, keyboard, modes, dialogs and reduced motion.
- `vite.verify.config.ts`: keep its plugin list in step with `/vite.config.ts`. If they drift, the verified app is not the real one.
