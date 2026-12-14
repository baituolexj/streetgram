# Jalan Siapa? NPC agents (Cloudflare) — setup spec

Status: draft for KJ's review, 14 Dec 2026. No code yet.

## Goal
Each tokoh (Yap Ah Loy, P. Ramlee, later Tun Razak and others) lives on the companion site as an NPC with its own persona, routine and posts. The site feels alive, and no unreviewed AI words about real people go live.

## Shape
- **One Worker project**, `jalan-siapa-npc`, next to the site (or inside it as extra bindings).
- **One Agent class, `Tokoh`** (Cloudflare Agents SDK, which runs on Durable Objects). There is **one instance per tokoh**, addressed by name: `yap`, `ramlee`.
- Each instance loads `personas/<id>.md` plus that tokoh's facts from `episodes.ts`.

## What an agent holds (its own SQLite state)
| Table | Purpose |
|---|---|
| `queue` | drafts and approved items: id, type (post, story, poll, comment, status), text_ms, text_en, image_key, fact_id, publish_at, state (draft, approved, published, rejected) |
| `memory` | what it posted recently, running jokes, which posts it has commented on |
| `status` | current mood and when it changes |

## Loop
1. **Routine (auto, no AI).** A daily timetable in KL time sets the status. For example, Yap is "di lombong" at 09:00 and "kopitiam" at 16:00. The agent sets its own timers with `this.schedule`.
2. **Drafting (AI).** Once a week, each agent drafts about 7 items in persona. Every item must cite a `fact_id` from its whitelist, or it is a pure status line with no history claim.
3. **Review (KJ).** Drafts go to a daily digest, or to a pull request that edits `schedule.json`. KJ approves, edits or rejects. **Nothing drafted by AI publishes without approval.**
4. **Publish (auto).** Approved items go out at `publish_at`. Stories expire after 24 hours.
5. **Cross-talk.** When a post publishes, the agent can ask another agent for a reply comment, for example `getAgentByName(env.TOKOH, "ramlee").draftComment(postId)`. That reply also enters the queue as a draft.

## Episode launch (Workflow)
A Cloudflare Workflow runs once for each new episode:
- **Day 0:** pin the reel and post a teaser story.
- **Day 1:** post a quiz poll story.
- **Day 3:** post two fact posts.
- **Day 7:** unpin.

The Workflow waits between steps with `step.sleep`. Its content comes from approved items only.

## Guardrails
- Facts are referenced by id, never retyped, and the existing content tests check them.
- Personas never sell, endorse brands, comment on politics or religion, or claim things outside the whitelist.
- Each persona keeps the "Akaun fiksyen" framing, and every post shows the "AI · Fiksyen" label.
- `PAUSED=true` in env stops all publishing.
- There is **no open chat with visitors**. If DMs are added, they are preset questions with answers built from facts and labelled as AI.
- P. Ramlee is a beloved, recent figure, so review his posts with extra care, and his family's view may matter.

## Open questions for KJ
- Review channel: daily digest by email, a Telegram bot, or a GitHub pull request?
- LLM: Workers AI or the Claude API for drafting?
- Should NPC cross-talk comments be drafted and need approval (recommended), or be pre-scripted only?

## Costs
Cron Triggers are free. Agents and Durable Objects, Workflows and Workers AI are billed by usage. Check current Workers pricing before building, because the Paid plan may be needed.

Docs: https://developers.cloudflare.com/agents/api-reference/agents-api/ · https://developers.cloudflare.com/agents/api-reference/calling-agents/
