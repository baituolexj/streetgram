# Reel playback

A visitor presses a reel poster and the film plays in a native video dialog, streamed from the private R2 bucket with byte ranges so seeking works. In the Reels gallery the dialog can step to the previous or next tokoh. If the file is missing, the dialog shows an error with a retry button instead of a black box.

## Sub-features

- `reel-open` opens a modal `dialog` named after the tokoh, containing a `video` that autoplays.
- `reel-stream` serves `/api/video?file=<reel.file>` as `video/mp4` with `Accept-Ranges: bytes`. Range requests return 206.
- `reel-seek` makes setting the playback position issue a new range request, and playback resumes.
- `reel-gallery-nav` provides **Reel sebelumnya** / **Reel seterusnya** (↑/↓, or a vertical swipe) in the Reels gallery only. They are disabled at the ends.
- `reel-close` closes the dialog with **Tutup**, Escape or a click on the backdrop.
- `reel-error` shows `Video tidak dapat dimainkan.` (`role=alert`) and **Cuba lagi** when the MP4 is absent.
- `reel-private` returns 404 for any `file=` not listed in `src/data/tokoh.ts`.

## How to get to it (user POV)

- The feed (`/`): the pinned reel card, **📌 Disematkan · Reel baharu**, has a poster button.
- A profile (`/tokoh/yapahloy`): the first grid tile.
- A street page (`/jalan/jalan-yap-ah-loy`): the first tile under **Di jalan ini**.
- The Reels gallery (`/reels`, the **Reels** nav item): one poster per tokoh.

## Driving it with Playwright (sgv drive)

Preconditions:

- A fresh instance. For playback, seed each tokoh you will open: `sgv seed-reel RUN_ID yapahloy` (also `p.ramlee` and `tunrazak` for gallery navigation). Each one puts a 4 s, 360×640 H.264/AAC test MP4 at `reels/<reel.file>`.
- For `reel-error`, leave a tokoh unseeded.

- **Open from a profile.** `s.go('/tokoh/yapahloy')`, then click `getByRole('button', { name: 'Mainkan reel — Yap Ah Loy' })`. `getByRole('dialog', { name: 'Yap Ah Loy' })` is visible and contains `video`.
- **Plays.** Run `page.waitForFunction(() => { const v = document.querySelector('dialog[open] video'); return v && v.readyState >= 2 && v.currentTime > 0.3 })`. The `/api/video?file=yap-…mp4` responses are 200 or 206 with `content-type: video/mp4`.
- **Seek.** Set `v.currentTime = 3` with `evaluate`. `currentTime` keeps advancing from 3, and at the end `ended` becomes true.
- **Range support.** The browser's first `/api/video` response is already 206 with `content-range: bytes 0-…/<size>`. For a non-zero range, `fetch(URL_ + '/api/video?file=yap-59efc649.mp4', { headers: { Range: 'bytes=100-199' } })` returns 206 with `content-range: bytes 100-199/<size>` and 100 bytes.
- **Close.** Click `getByRole('button', { name: 'Tutup' })` inside the dialog, or press Escape. No `dialog[open]` remains.
- **Gallery navigation.** `s.go('/reels')`, then click `Mainkan reel — Yap Ah Loy`. `Reel sebelumnya` is disabled. Click `Reel seterusnya`, and the dialog's name and the `video` `aria-label` become `P. Ramlee` with a new `src`.
- **Other entry points.** From `/`, click the reel card's poster; it is the newest by sync date, or the last tokoh when no sync exists. From `/jalan/jalan-yap-ah-loy`, click the first `.grid` tile. Each opens the same dialog.
- **Error state.** On an unseeded tokoh, open its reel. `getByRole('alert')` has `Video tidak dapat dimainkan.` and `getByRole('button', { name: 'Cuba lagi' })` is present.
- **Private.** `fetch(URL_ + '/api/video?file=../config/links.json')` and an unknown filename both return 404.
- **Proof.** Capture the dialog while playing, after seeking and in the error state, plus a note of the `/api/video` statuses and headers.

## Gotchas

- Playwright's headless shell plays H.264 (`canPlayType('video/mp4; codecs="avc1.42E01E"')` is `probably`; checked 2026-12-15). `seed-reel` encodes with libx264, or libopenh264 on Fedora's ffmpeg-free. Don't seed other codecs.
- The seeded MP4 is about 1 MB, so the browser fetches it in one 206 and a seek makes no new request. Prove range handling with an explicit `Range` fetch, not by waiting for a seek request.
- The film files are not in git. A fresh instance has none, so an unseeded open shows the error state, not playback.
- `reel.file` names are versioned (`yap-59efc649.mp4`). `seed-reel` reads the current name from `src/data/tokoh.ts`. Re-seed after that file changes.
- `/api/video` responses are `immutable` for a year. Reusing one browser context across re-seeds can play a stale cached copy. Use `s.newVisitor()`.
- The gallery's ↑/↓ buttons exist only on `/reels`. Profile, street and feed dialogs have only **Tutup**.
