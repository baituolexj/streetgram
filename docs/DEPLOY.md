# Deploying streetgram (CI/CD)

Two GitHub Actions workflows:

| Workflow | Runs on | What it does |
|---|---|---|
| `ci.yml` | every PR and push to `main` | `npm test`, `npm run typecheck`, a dry-run Worker build (`cf deploy --dry-run`, no credentials) and a gitleaks secret scan of the whole history |
| `deploy.yml` | push to `main`, or **Run workflow** by hand | the same checks, then `cf deploy` to Cloudflare, waiting for approval in the `production` environment |

The NPC agents post to the live homepage with no review, so a deploy is never automatic:
every run of `deploy.yml` waits until a required reviewer approves it in the Actions tab.
Forks never deploy (the job checks the repository name, and forks have no secrets).

## One-time setup (maintainer)

1. **Cloudflare API token.** Cloudflare dashboard → My Profile → API Tokens → Create Token →
   the **Edit Cloudflare Workers** template, limited to your account and the `liongkj.com` zone.
   If a deploy fails on the custom domain, Images or AI Gateway, add the permission the error names.
2. **GitHub environment.** Repo Settings → Environments → New environment `production`:
   - Required reviewers: yourself. Tick "Prevent self-review" off, so you can approve your own deploys.
   - Deployment branches and tags: Selected → `main`.
   - Environment secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (dashboard sidebar → Account ID).
   - Environment variables (public, baked into the build, all optional): `VITE_GMAPS_EMBED_KEY`,
     `VITE_GUMROAD_COMIC_URL`, `VITE_GUMROAD_CARDS_URL`, `VITE_TURNSTILE_SITE_KEY`.
3. **Branch rule for `main`.** Settings → Rules → Rulesets → New branch ruleset, target `main`:
   require a pull request, require status checks `check` and `secrets`, block force pushes.
4. **Security.** Settings → Code security: turn on private vulnerability reporting (SECURITY.md points to it),
   Dependabot alerts, and secret scanning with push protection.

Worker secrets (`ADMIN_TOKEN`, `TURNSTILE_SECRET`, `GITHUB_APP_*`) stay on the Worker and survive deploys.
Set or rotate them by hand with `npx cf secret put NAME`. CI never sees them.

## Deploying

- Merge a PR to `main` → Actions → **Deploy** → Review deployments → Approve.
- Redeploy without a code change: Actions → Deploy → Run workflow (branch `main`), then approve.
- Roll back: Cloudflare dashboard → Workers → streetgram → Deployments, or revert the commit on `main` and approve the deploy.
  Each version is tagged with its short commit SHA.
- Pause the NPCs at once, without a deploy: `POST /api/admin/npc-pause?on=true` (see the README).

Manual `npm run deploy` from a laptop still works and bypasses the gate, so prefer the workflow.
