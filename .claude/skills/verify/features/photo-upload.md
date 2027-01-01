# Street photo upload and review

A visitor sends a photo of a street from that street's page. It waits in a private queue with its EXIF/GPS data stripped, and only the admin can see it. The admin approves it, after which every new visitor sees it on the street page with the given credit, year and CC BY-SA 4.0, served resized as AVIF or WebP. Or the admin rejects it and it is deleted.

## Sub-features

- `upload-form` picks an image, shows a preview, takes year and credit, and enables submit only after consent.
- `upload-send` sends the photo (POST `/api/uploads` → 202), shows the thank-you status and stores it under `pending/<street>/` in R2 with form metadata.
- `upload-strip` removes EXIF/GPS/XMP from the stored bytes.
- `upload-private` keeps a pending photo hidden: an anonymous key fetch returns 404 and the street page is unchanged.
- `upload-soon-street` shows the same form on a coming-soon street page, when `src/data/streets.ts` has a street with `soon: true`.
- `admin-auth` rejects a wrong token with an `unauthorised` error and lists the queue with previews for the right one.
- `admin-approve` (`Lulus`) moves the photo to `approved/` with an `approved` timestamp and removes the card.
- `admin-reject` (`Tolak`) deletes the photo, which never appears anywhere.
- `street-public` shows the approved photo to a new visitor in `Foto sebenar` with credit, year and licence, loaded through `/api/photos?key=…&w=…` as `image/avif` or `image/webp`.

## How to get to it (user POV)

- Open a released street (`/jalan/jalan-yap-ah-loy`), scroll to **Ada gambar jalan ini?** and choose **📷 Pilih gambar**.
- Open a coming-soon street (**Jalan ini menyusul**), if there is one. The same form is there.
- The admin opens `/admin`, enters **Token admin** and presses **Muat**, then uses **Semakan gambar**.

## Driving it with Playwright (sgv drive)

Preconditions:

- A fresh instance (`sgv up`) with no approved photos for `jalan-yap-ah-loy`.
- A fixture made with `sgv fixture-jpeg <path>`. The journey writes it into the evidence directory.

The whole flow is scripted: `sgv drive RUN_ID .claude/skills/verify/journeys/photo-upload.mjs`. It ends with `all checks passed` and exit code 0. The steps are:

- **Baseline.** `s.go('/jalan/jalan-yap-ah-loy')`. The level-1 heading is `Jalan Yap Ah Loy` and the text `Belum ada foto sebenar untuk jalan ini.` is visible.
- **Fill form.** Inside `form.up`: `locator('input[type=file]').setInputFiles(fixture)`, wait for `getByRole('img', { name: 'Pratonton' })`, then fill `getByLabel('Tahun (anggaran)')` and `getByLabel('Nama untuk kredit')`. `getByRole('button', { name: 'Hantar untuk semakan' })` is disabled until `getByRole('checkbox').check()`.
- **Send.** Click submit. The `/api/uploads` response is 202, and `getByRole('status')` contains `Terima kasih!`.
- **Stored and stripped.** `r2.ls('pending/jalan-yap-ah-loy/')` has one object whose `meta` has the credit, year and `licence: 'CC BY-SA 4.0'`. `r2.get(key)` bytes contain neither `Exif\0\0` nor the fixture's `SGVCamMake`.
- **Still private.** An anonymous `fetch(URL_ + '/api/photos?key=' + encodeURIComponent(key))` returns 404, and the street page still shows the empty text.
- **Admin auth.** `s.go('/admin')`, fill `getByLabel('Token admin')` with a wrong value and click `getByRole('button', { name: 'Muat' })`: the text `unauthorised` appears. With `TOKEN`, the heading `Semakan gambar` appears, and the `.post` card that contains the credit has a loaded `.media img`.
- **Approve.** Click that card's `getByRole('button', { name: 'Lulus' })` and the card detaches. `r2.ls('approved/jalan-yap-ah-loy/')` has the object with `meta.approved` set, and `pending/` no longer has it.
- **Public.** In the same browser that loaded the empty street page, `s.go('/jalan/jalan-yap-ah-loy')`. The `.rphotos figure` with the credit has the figcaption `<credit> · <year> · CC BY-SA 4.0`. After `scrollIntoViewIfNeeded()` its `img` has `naturalWidth > 0`, and the `&w=` response is 200 with `image/avif` or `image/webp`.
- **Reject.** Upload a second photo with a different credit. In a new visitor, load `/admin` and click that card's `Tolak`. Neither `pending/` nor `approved/` holds it, and the street page doesn't show it.
- **Proof.** `photo-upload/01…09-*.png` + `.aria.yml`, `resized-response.json`, `fixture.jpg` and `browser.log`.

## Gotchas

- `/api/photos?street=` is `no-cache`, so the browser that saw the empty list before approval must show the photo on its next load. Prove publication in that same browser; a fresh visitor would hide a caching regression.
- The photo `img` is `loading="lazy"`. Scroll it into view before checking `naturalWidth` or waiting for the `&w=` request.
- The local R2 explorer's list endpoint returns empty `custom_metadata`. `r2.ls` re-reads each object metadata-only, so use it rather than the raw list endpoint.
- The upload rate limit is 10 per 60 s per IP, and all local requests count as one client. More than 10 uploads in a minute return 429 (`Terlalu banyak muat naik`).
- The admin note says EXIF is stripped on upload. The journey checks that sentence and, separately, the R2 bytes. Only the bytes prove the stripping.
- The expected `browser.log` lines are the wrong-token `http 401 GET /api/admin/uploads`, its console error, and up to two `requestfailed POST /api/admin/uploads net::ERR_ABORTED`, one after Lulus and one after Tolak. They are harmless: the admin page removes the card once the POST's headers arrive and never reads the body, so the journey's next navigation cancels the unread body. The R2 checks right after them prove the approval and rejection landed. Anything else needs an explanation.
- Rerunning the journey on the same instance fails the baseline check because a photo is already approved. Use a new instance.
