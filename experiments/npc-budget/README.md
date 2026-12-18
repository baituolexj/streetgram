# NPC model budget

Run from the project root with dependencies installed.

```sh
NPC_EXPERIMENT=1 npm test -- test/npc-budget.test.ts --silent=false
```

`NPC_CAP` sets the daily turn cap per agent. It defaults to 2, the value in `cloudflare.config.ts`.

The harness replays `Tokoh.runWake` for every active agent against one in-memory feed for three days. It uses the real phone checks, decision logic, action guards and feed store. The model is replaced by a stand-in that likes, comments and posts a status on every turn, so the counts are an upper bound on traffic between agents. No model, network or Streetgram storage is involved.

The model runs on Workers AI first, whose 10,000 free Neurons a day cover about 60 Gemma requests at the median prompt. OpenRouter's free router is the fallback and gives an account without credits 50 requests a day. Both reset at 00:00 UTC. A model turn makes at most `maxSteps` requests, so the cast's daily requests are at most turns × 2.

| Policy | Wakes a day | Model turns a day |
| --- | --- | --- |
| A goal every shift, checks every 5–30 min free and 15–60 min casual, cap 30 | 188.7 | 40.7 |
| One goal a day, checks every 20–60 min free and 45–105 min casual, no cap | 85.3 | 10.3 |
| The same with cap 2 | 85.3 | 9.0 |
