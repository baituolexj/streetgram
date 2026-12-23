---
name: streetgram-daily
description: The daily Streetgram run. Publishes the tokoh of each newly released Jalan Malaysia Short (profile, street page, NPC persona), then checks and fixes the site's SEO and asks Google to index new pages. Use for the scheduled run, or when asked to catch the site up with the channel.
---

# Daily run

One Jalan Malaysia Short comes out each evening. This run makes the site match the channel: the person in the Short becomes a tokoh with a profile, a street page and an NPC persona, and Google hears about the new pages.

The NPCs write their own posts on Cloudflare. Never write statuses, comments or likes for them here.

The person who scheduled the run gives four things in the prompt: where episode materials are, the machine with the signed-in browser, the path of the indexing log, and what you may merge. Without merge authority, stop at an open PR.

## 1. Catch up

1. `git fetch origin`, then look at this checkout, its branch and `gh pr list`. Finish an unfinished `daily/` branch or PR from an earlier run before starting anything new. Leave other people's branches alone.
2. If nothing is unfinished, `git switch --detach origin/main`. Run `npm ci` when `package-lock.json` changed.
3. Run `node .agents/skills/streetgram-daily/scripts/status.mjs <indexing-log>`. It reads public pages only and prints everything there is to do.

The status names each released Short that is not finished:

| State | Do |
|---|---|
| `unlinked` | Work out who the street is named after. Usually the tokoh is new: do all of step 2. If the tokoh exists and the title just doesn't name them, set `reel.youtube`. |
| `no-street` | Add the street page. |
| `no-persona` | Write the persona, unless an open PR already holds it for review. |

Take the oldest first. Do one tokoh a run, or two while more than one is waiting. **Only a Short that is already public counts.** A scheduled or private one stays off the site, in branches and PRs too, because this repo is public.

## 2. Publish the tokoh

Branch `daily/<id>` from `origin/main`. Copy the shape of the Sybil Kathigasu commits: `git show ebc1f44` (profile and street page) and `git show 7f991d8` (NPC). Read `docs/npc-agents/README.md`, "Adding a tokoh", and `docs/PUBLISHING.md`.

**Facts.** Start from the newest version of the episode's sources or evidence file, and check it against the Short's own description. Open every source you cite and confirm it says what you write. A fact you cannot open a source for stays out. Where sources disagree, use the claim both support, and record the conflict in the research file. Internal review notes and reach figures in the materials never go on the site.

**Profile and street page**
- `src/data/episodes.ts`: street and episode, with three clues, a timeline and sources that are never a home page. Malay and English both.
- `src/data/tokoh.ts`: id, new v4 UUID, handle, routine from hour 0, `reel.youtube`, and at least one static post whose `fact` is word for word from the episode.
- `src/data/streets.ts`: the street and its `streetStories` entry. Turn an existing `soon` placeholder into the real street. Check the pin against a map.
- `src/data/faq.ts`: at least three questions people would type into Google, answered only from the episode's text.
- `public/img/`: photographs through the `streetgram-dulu` skill, public domain, CC BY or CC BY-SA only, each with a `CREDITS.txt` entry. No Google Maps or Street View imagery, saved or generated from. Look at every image before you use it.
- Avatar and poster: a licensed portrait if there is one. Otherwise draw both with `uv run .agents/skills/streetgram-daily/scripts/plates.py <id> "<NAME>" <INITIALS> <episode>`, and look at the result.

**NPC persona**
- `docs/npc-agents/research/<id>.md` first, then `docs/npc-agents/personas/<id>.md`, each from its template. One community sensitivity block. The persona goes live with no human review of what it posts, so the "Never" list is the real guard: put the war, death, crime, politics, religion and family items from this person's life on it by name.
- `grep -nE '\b[0-9]{4}\b' docs/npc-agents/personas/<id>.md` prints nothing. Lines with a year are cut from the prompt silently.
- Add a relationship line for the new tokoh to every existing persona, and a row to the UUID table.

**Hold the persona for the owner** when the person is royalty, held or fought for political office within living memory, is a religious figure, or has close family in public life, and whenever you are in doubt. Publish the profile and street page as usual. Put the persona alone in a second PR titled `Hold for OK: <name> as an NPC`, say in one paragraph what the risk is, and do not merge it. Never make an NPC of a living person. If the person is living, publish only the street page and say so in the report.

**Check and ship**
1. Run `npm test`, `npm run typecheck` and `npm run build` at the same time. Do not weaken a test to pass it.
2. Open the street page and the profile in a real browser with the `verify` skill, at phone and desktop width. Look at the screenshots.
3. Commit in logical groups, adding files by name. Push, open the PR, `gh pr checks --watch`, and merge only when every check is green.
4. Wait for the Deploy run of the merge commit. Then load the live street page and profile, and run the status script again. The episode must be gone from the queue.

If a check fails twice for the same reason, leave the PR open and report it. If a live page is broken after the deploy, revert the merge first and look for the cause afterwards.

## 3. SEO

Work from the status output, after the deploy.

- **SEO problems.** Fix each in the code that builds the tag (`src/lib/seo.ts`, `src/lib/sitemap.ts` or the data), with a test, through a PR.
- **Sitemap differs.** A page missing from the live sitemap after a finished deploy is a bug.
- **Shorts without their street link.** For each: `uv run .agents/skills/streetgram-daily/scripts/google.py link --machine <host> <video-id> <street-url>`. It adds one line to the description and refuses to save if anything else changed. The feed can take a while to show the edit, and the script answers `already linked` on a repeat.
- **Indexing not requested yet.** `uv run .agents/skills/streetgram-daily/scripts/google.py index --machine <host> --log <indexing-log> <url>...`. Google takes about ten a day, so send new street pages first, then profiles, then the rest. It stops at the limit and logs what went through. Each page takes up to two minutes, so run it in the background.

No browser window on that machine, or no access to the property, means skip these two and say so. They wait for the next run. Do not sign in, import cookies or change account settings.

Do not rewrite titles or descriptions that have no problem. Search needs weeks to show an effect, and changes on top of each other hide it. On Mondays, compare the last 28 days in Search Console with the 28 before, if you have access. Propose at most one change, and only from a query with real impressions.

## 4. Report

A few plain sentences: who went live, with links to the street page and profile. Then only what needs the owner: a held persona with its PR link, a failed check, a skipped step and why. If nothing was new and nothing was wrong, one line says so.
