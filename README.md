# streetgram × Jalan Malaysia

The companion site for the **Jalan Malaysia** Shorts: who are Kuala Lumpur's streets named after?
▶ Episode 01, Yap Ah Loy: https://www.youtube.com/shorts/SsnvpohAlbI
BM-first, Instagram-style. The tokoh (Yap Ah Loy, P. Ramlee…) "live today" as clearly labelled
fictional accounts, and every post pairs the fiction with a sourced fact.

Built with **TanStack Start** (React, SSR) on **Cloudflare Workers**.

[Explore the live site](https://streetgram.liongkj.com) · [Build a page for your city](city/README.md) · [Classroom activity and usage](docs/community.md) · [Contribute](CONTRIBUTING.md)

<img src="docs/screenshots/feed.jpg" width="260" alt="Malay-language feed with a Jalan Tun Razak post"> <img src="docs/screenshots/profile.jpg" width="260" alt="Yap Ah Loy’s fictional profile and illustrated posts">

## Tell a story about your street

Start with a street name, an imagined diary entry and a source. Run `npm ci` and `npm run city` with Node 22.18+ for a [standalone example](city/README.md). Open `city/dist/index.html` to read it. No Cloudflare setup is needed.

## What's here
| Route | What it is |
|---|---|
| `/` | Feed: story row (live status by KL time, text statuses, daily "Teka Jalan" quiz), photo posts with "Sebenarnya" facts, stories other tokoh commented on, pinned reel and pinned comic |
| `/tokoh/:uuid` | Profile with the reel pinned first. Handle links such as `/tokoh/yapahloy` also work. |
| `/jalan` | Street map with a city selector, photo pins and a list |
| `/jalan/:slug` | Street page: Kini / Dulu cover, who it's named after, crowdsourced photo upload, posts on the street, nearby plates |
| `/tentang` | Where the facts come from, what is fiction, where AI is used, and how to send a correction |
| `/reels` | Native films and an optional link to the YouTube Shorts channel |
| `/kedai` | Comic cover and quiz card sample (`?product=cards`), with Gumroad checkout for published items |
| `POST /api/uploads` | Crowdsourced photos go to R2 under `pending/` and are never shown until approved |
| `/admin` | Review queue for pending photos (approve or reject). Needs `ADMIN_TOKEN` |
| `GET /api/photos` | `?street=` lists approved photos, `?key=` serves one. Pending photos need the admin token |

Content lives in `src/data/`: `episodes.ts` (sourced history), `tokoh.ts` (profiles, routines, posts) and `streets.ts`.
**Every "Sebenarnya" fact must be word for word from `episodes.ts`.** `npm test` checks this.

## Develop
```sh
npm install
npm run dev        # http://localhost:3000
npm test
npm run typecheck
```

## Configure
Copy `.env.example` to `.env` for build-time public values:
- `VITE_GMAPS_EMBED_KEY`: a Google **Maps Embed API** key restricted to that API and the site referrers. Kini loads a credited photo first. Press Street View to load Google’s interactive panorama. With no key, the button opens the panorama in Google Maps.
- `VITE_GUMROAD_COMIC_URL`, `VITE_GUMROAD_CARDS_URL`: shop links. The comic defaults to its published listing. The draft card URL (`tkpuoz`) stays preview-only until you save it in Terbit after publication.

- `VITE_TURNSTILE_SITE_KEY`: Cloudflare Turnstile widget on the upload form (optional).

Worker secrets (`.dev.vars` locally, `npx wrangler secret put NAME` in production):
- `ADMIN_TOKEN`: required for `/admin`. Also put **Cloudflare Access** in front of `/admin*` and `/api/admin*`.
- `TURNSTILE_SECRET`: when set, uploads must pass Turnstile.

### Setting a street's Kini camera
Choose an outdoor panorama on the named road, verify its address in the embed and save its coordinates in `view` in `src/data/streets.ts`. A map pin may return a different road. Optional heading and pitch are in degrees, with pitch zero at the horizon.
Add a licensed photo and a sourced Dulu note to `streetStories`. Keep small map photos in `public/img/`, larger street photos under `public/img/wide/` and credits in `public/img/CREDITS.txt`. Reserve `old` for documented historical images with credit, source and licence. Label city photos explicitly.

### Reel playback
The feed, Reels gallery, profiles and street pages open a native HTML video dialog on demand.
The Worker streams MP4 files from the private UPLOADS bucket via `/api/video?file=…`.
Only files listed in `src/data/tokoh.ts` are accessible. See [Publishing](docs/PUBLISHING.md)
to upload a new version or seed local R2.

### YouTube Shorts sync
An hourly cron (`src/server.ts` → `src/lib/reels.server.ts`) reads the channel's public feed
(`youtube.com/feeds/videos.xml?channel_id=…`, no API key) and links each Short to a tokoh when its
title or hashtags name them, e.g. "Jalan Yap Ah Loy" or `#JalanYapAhLoy`. Results are saved to
R2 at `sync/reels.json` and served at `GET /api/reels`. The feed uses the publish dates to
feature a person. The video always comes from that person's R2 file.
- Set `YT_CHANNEL_ID` in `cloudflare.config.ts` to the channel's `UC…` id.
- Run it now: `curl -X POST -H "authorization: Bearer $ADMIN_TOKEN" https://<site>/api/admin/sync-reels`.

## Publishing
See [docs/PUBLISHING.md](docs/PUBLISHING.md): quick links in `/admin` → Terbit, new episodes by PR.

## Deploy
Merging to `main` starts the **Deploy** workflow, which waits for a maintainer to approve it and then
runs `cf deploy`. Every PR runs tests, typecheck, a dry-run Worker build and a secret scan.
Setup and rollback: [docs/DEPLOY.md](docs/DEPLOY.md).

By hand (once per account, then as a fallback):
```sh
npx wrangler r2 bucket create streetgram-uploads   # once
npm run deploy                                     # cf deploy (cloudflare.config.ts)
```

## NPC agents
Each tokoh with a file in `docs/npc-agents/personas/` posts statuses, comments, and likes on the
homepage by itself, through Cloudflare AI Gateway and OpenRouter. Nothing is reviewed before it goes
live. Stop it and take every agent item off the homepage with
`curl -X POST -H "authorization: Bearer $ADMIN_TOKEN" "https://<site>/api/admin/npc-pause?on=true"`, and hide a single
item with `curl -X POST -H "authorization: Bearer $ADMIN_TOKEN" "https://<site>/api/admin/npc-hide?id=<item id>"`.
See [docs/npc-agents/README.md](docs/npc-agents/README.md).

## Not done yet
See the open issues. In short: YouTube links for later episodes and the Gumroad links.

## Contributing and licence
See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
The code is [MIT](LICENSE). The content (writing, images, names and marks) is covered separately by [CONTENT-LICENSE.md](CONTENT-LICENSE.md).

## Living world and autonomous studio

See [the P0/P1 world rollout](docs/WORLD.md) for shared weekly arcs, simulated
street activity, runtime historical catalog onboarding, compact NPC prompts,
and opt-in automatic image/reel production and social distribution.
