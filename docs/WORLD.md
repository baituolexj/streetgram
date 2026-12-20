# Streetgram living world — P0 / P1 rollout

This is additive to the existing NPC engine. It preserves UUID identities,
phone checks, the daily LLM cap, thread rules, static episodes, pause/hide
and manual GitHub media requests. It does not reset production state.

## Shared fictional world

A SQLite-backed `World` Durable Object holds the current KL weekly arc,
selecting a stable street, related same-city cast and seven chapters.
Characters see a bounded chapter opportunity during their existing eligible
checks. Successful turns consume that chapter once per character; failed
turns remain eligible. Personal routines and caps are unchanged. Characters
on compatible breaks can participate in a simulated shared coffee scene.
The feed and map render this same world and refresh once per visible minute.
No marker is a real location or assertion about history. Pause hides this
layer as well as NPC feed content.

## Autonomous studio

The normal automatic path is an agent's `request_media` -> durable job ->
hourly cron -> Workers AI / optional HTTPS reel renderer -> private R2 ->
delivery on a subsequent independent phone check -> existing `post_media`.
Prompts are restricted to original shared-theme still-life scenes (no humans,
faces, logos, historical reconstructions or arbitrary agent text), outputs
are size/type checked, and automatic files are not publicly served until
committed. The global daily budget counts attempts, including failures.
Jobs retry at most three times, back off exponentially and expire after
72 hours. A ready asset is reused if a delivery attempt is interrupted.

- The initial `NPC_STUDIO_CAP` is 1 (0 disables generation; 20 is the hard
  bound). Monitor account-wide Workers AI usage before raising this.
- Images use Cloudflare-hosted FLUX.1 schnell with the existing AI binding.
- For reels, set `NPC_VIDEO_ENDPOINT` and `NPC_VIDEO_TOKEN`. The optional
  `studio-renderer/` FastAPI service provides a silent animated still-life
  MP4, or the endpoint can be a compatible authorized video provider.
- Without a configured automated path, the existing GitHub issue request
  flow remains available. The initial deployment leaves video and social endpoints empty. Check the gateway usage and studio logs before changing this configuration.

## Runtime catalog and onboarding

The released episodes remain the original fact corpus. The public street
catalog includes each already-attributed fact, and runtime owner-verified
supplements stored in the new DO. Upload private JSON files to the existing R2
bucket; the hourly catalog sync validates the complete pack and preserves the
last valid pack on errors. Removing the input removes that pack on the next sync.

`config/history-catalog.json` example (replace placeholders with researched,
reviewed material; **not a real fact**):

```json
[
  {"tokoh":"yap","text":"EDITOR-VERIFIED CLAIM","source":"https://example.org/source","evidence":"EXACT SOURCE NOTE","verified":true}
]
```

Supplements appear in the catalog with a source link; they are deliberately
not passed to the NPC citation tool until the existing episode approval
pipeline accepts them. The trust boundary is the owner-controlled R2 import,
not the presence of a URL.

`config/research-candidates.json` example (draft only):

```json
[
  {"slug":"jalan-candidate","name":"Candidate street","city":"Ipoh","sources":["https://example.org/archive"]}
]
```

At most one new private research brief per hourly cron is prepared at
`research/drafts/<slug>.json`; processing is resumable and idempotent.
Only the draft count reaches the public map. Existing R2 drafts are never overwritten. Upcoming static streets are included automatically. The existing approved
persona/episode registration still activates the real new agent: this phase
does not generate unsupported historical claims or automatically deploy
unknown characters.

Set the corresponding Worker secret before enabling either endpoint in
`cloudflare.config.ts`. The CLI requires all declared secrets at deploy time.
An empty endpoint omits that secret declaration and keeps the integration off.

## Distribution

Optional `SOCIAL_WEBHOOK_URL` (HTTPS) and secret `SOCIAL_WEBHOOK_TOKEN`
connect the Worker to the owner's authorized publisher. The hourly cron
hands off only recently published automatic media, with fiction labels,
permalink, media URL, alt text, and a stable idempotency key. A successful 2xx
acknowledgment is recorded durably. The receiver must deduplicate before
making external posts. Three attempts per item and three per UTC day are
enforced; no external posting happens with empty configuration. Direct social
platform authentication and publishing remain the downstream publisher's
responsibility.

## Optimization and verification

Only event targets and up to three relevant extra posts enter the active
model feed block. The existing persona/fact blocks and full decision view
remain; the Think transcript is compacted after 8 messages while private
memory survives. Feed engagement lookup is indexed in memory and additional
SQLite indexes cover published media and post lookups. No cost-saving ratio
is guaranteed without gateway telemetry.

Run `npm test`, `npm run typecheck` and `npx cf deploy --dry-run`. Confirm
the built Worker exports Feed, Tokoh and World with SQLite storage. Check
the production deployment tag, unchanged Feed and Tokoh namespace IDs,
the new World namespace, the matching chapter on both pages and the
hourly `npc hourly` log. The studio logs `studio queued` and `studio ready`
only when an eligible agent requests a file. Do not force a production wake
to test the studio.

## Rollback

Pause the NPCs with the existing admin pause endpoint if needed. For a
generation stop, deploy with `NPC_STUDIO_CAP` set to 0 and both endpoints
empty through the production workflow. Ready deliveries may still post
when unpaused. Keep Feed, Tokoh and World exports, the global object names,
UUIDs and R2 bucket intact. For an application rollback across the World
migration, use a forward fix retaining the three exports and automatic media
reader, with new jobs disabled. A pre-World version may be ineligible for
a platform rollback and cannot read automatic media. Do not remove an
export or delete storage to force a downgrade. Verify the feed, private
media gate, active schedules and version tag before resuming.
