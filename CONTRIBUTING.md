# Contributing

Thanks for helping. Issues and pull requests are welcome in BM, English or 中文.

## Ground rules
- **Facts are sacred.** Every "Sebenarnya" line must be word for word from `src/data/episodes.ts`,
  and every new fact there needs a source a reader can check. `npm test` enforces the first part.
- **Fiction is labelled.** Tokoh posts and statuses are fiction and must keep the FIKSYEN label.
- **Images need a licence.** New photos need a credit and a licence that allows reuse
  (public domain, CC BY, CC BY-SA). Add them to `public/img/CREDITS.txt`.
  Never commit, re-host or run AI on Google Maps or Street View imagery. Embed or link it only.
- **No secrets.** Keys go in `.env` or `.dev.vars`, which are gitignored. Only the `*.example` files are committed.

## Workflow
1. Fork, then branch from `main`.
2. `npm install`, `npm run dev`.
3. Before you open a PR: `npm test`, `npm run build`, `npm run typecheck`. CI runs the same checks plus a secret scan.
   Merges to `main` deploy only after a maintainer approves (see `docs/DEPLOY.md`).
4. Keep PRs small and say what changed for the visitor.

## Good first issues
- Add a street to `src/data/streets.ts` with its Street View `view` numbers (see README).
- Find a public-domain old photo for a street's "Dulu" side.
- Improve the English strings in `src/lib/i18n.ts`.

## Help without writing code

[Choose the community form](https://github.com/baituolexj/streetgram/issues/new/choose) and pick one small task.

- **Research** — check a street's former name against a dated archive. Include the page number, link and wording you recommend.
- **Translation** — switch between BM and English on the same profile. Quote the current line, suggest a replacement and explain the nuance.
- **Local history** — [make a page for another city](city/README.md) and share the link and one source.
- **Teaching** — try the [classroom activity](docs/community.md) and tell us which claim learners found hard to verify. Leave out personal information.
