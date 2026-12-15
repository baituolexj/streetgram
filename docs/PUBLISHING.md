# Publishing to streetgram

There are two lanes. Use the quick one whenever you can.

## 1. Quick links: no code, no deploy (`/admin` → Terbit)
For a tokoh **already on the site**, and for the shop:
- **YouTube Short**: published Shorts are picked up automatically every hour when the title or
  hashtags name the tokoh (`Jalan Yap Ah Loy`, `#JalanPRamlee`). To link one by hand, paste it in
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
3. `npm test` checks the facts. Merge to `main` and deploy (`npm run deploy`, or automatically
   if Workers Builds is connected to the repo).
