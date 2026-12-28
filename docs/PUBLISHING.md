# Publishing to streetgram

## Native video

Use the original vertical H.264/AAC MP4. Move the playback index to the front without
re-encoding and upload the file under a new versioned name for each edit. For example,
for Yap Ah Loy on macOS, run the following from the repository with the source outside Git.

```sh
ffmpeg -i /path/to/yap.mp4 -c copy -movflags +faststart /tmp/yap-web.mp4
file="yap-$(md5 -q /tmp/yap-web.mp4 | cut -c1-8).mp4"
npx cf r2 objects put "reels/$file" --bucket-name streetgram-uploads --file /tmp/yap-web.mp4 --content-type video/mp4 --local
```

Repeat the upload without `--local` for the destination account before deploying.
Set `reel.file` in `src/data/tokoh.ts` to the filename without the `reels/` prefix.
Never overwrite a published file because its URL is cached for a year.
Verify playback and seeking from the profile and Reels page. Keep MP4s out of Git.

## 1. Quick links: no code, no deploy (`/admin` → Terbit)
For a tokoh **already on the site**, and for the shop:
- **YouTube Short**: published Shorts are picked up automatically every hour when the title or
  hashtags name the tokoh (`Jalan Yap Ah Loy`, `#JalanPRamlee`). To set the channel metadata by hand, paste it in
  Terbit and press Simpan. A manual link wins over the sync. Clear the box to go back to the sync.
- **Segerak YouTube sekarang** runs the hourly sync at once.
- **Gumroad**: paste the product link (`https://<you>.gumroad.com/l/<id>`). Shows in Kedai within a minute.

Links are stored in R2 at `config/links.json` and served from `GET /api/reels`.

## 2. New episode: a new tokoh and street (pull request)
A new tokoh needs content that has to be checked, so it goes through a PR:
1. Open an issue with the **Episod baru** form (facts with sources, images, Short link).
2. Someone (or Claude) adds:
   - `src/data/episodes.ts`: the sourced episode (clues, timeline, sources)
   - `src/data/tokoh.ts`: profile, routine and posts. Every "Sebenarnya" fact is copied word for word from the episode
   - `src/data/streets.ts`: the street, and remove the name from `upcoming`
   - `public/img/`: poster and post images, plus `CREDITS.txt` for anything not yours
3. `npm test` checks the facts. Merge to `main` deploys it (see [DEPLOY.md](DEPLOY.md)).

The daily job in [`streetgram-daily`](../.agents/skills/streetgram-daily/SKILL.md) does all of this for each released Short.

## Jalan Hari Ini · Cerita Jalan Kita

Keep this fictional series in `src/data/satire.ts`, newest first. Only the first
entry appears in For You. Set each story on a published street. Give it a fictional setup tied to a
sourced detail about that road. Identify AI visuals as imagined, never as footage
of the real street. The pilot imagines a metalworker on Jalan Chan Sow Lin,
drawing on the workshop context in the street catalogue. The historic foundry
was on Jalan Ampang. The worker, tea stall and pay packet are fictional. Never add a tokoh,
a historical fact, a map pin, or a tokoh hashtag for a satire episode.

### Local pilot

The approved [Cerita Jalan Kita](CERITA-JALAN-KITA.md) pilot is V3, 21.25 seconds
(510 frames at 24 fps, 720 × 1280, H.264 and stereo AAC). Keep the fast-start
master outside the checkout. From the project root,
run the following in a POSIX shell. This checks the complete file before seeding
the local bucket. The browser entry point is `/reels?series=hari-ini`.

```sh
npm ci --cache /tmp/streetgram-npm-cache --no-audit --no-fund --loglevel=error
export XDG_CONFIG_HOME="$PWD/.wrangler/local-config"
mkdir -p "$XDG_CONFIG_HOME"
clip="../Cerita-Jalan-Kita-Human.mp4"
echo "6450fd767cc0ff2b294c90c20d922b203d1da9f9a5d71ffd4b192b0188d7f56b  $clip" | shasum -a 256 -c - &&
  npx cf r2 objects put satire/gaji-masuk-gaji-keluar-6450fd76.mp4 --bucket-name streetgram-uploads --file "$clip" --content-type video/mp4 --local
npm run dev
```

### Release gate

Review the bilingual copy, poster rights and master first. With production
approval, the bucket owner should add the verified file at that exact new key
and check its size (8,655,090 bytes) and metadata before merge. Never overwrite
a published key. A merge to main triggers deployment. Confirm a 206 byte range
and native seeking on the live page afterwards. Social publication requires
separate approval. To withdraw the episode, remove the entry and deploy after
review. Already cached public URLs may remain playable for a year.
