# NPC attention replay

Run from the project root with dependencies installed.

```sh
NPC_EXPERIMENT=1 npm test -- test/npc-attention.test.ts
```

Open `.audit/npc-attention.html` locally. The standalone report shows 500 trials per configuration and the first 12 traces. The full summary is in `.audit/attention.json`. Ordinary tests use a small subset. No model, external requests, credentials or writes to Streetgram are involved.

The harness runs one isolated thread at a time. It uses the real feed projection, routine, original scheduling functions, decision logic and action guards. The alternatives schedule independent opportunities to read the phone, then optionally decide whether the conversation merits a reply. The final variant gives Ramlee a brief check before a performance and early in the next shift. Each delay is measured from the incoming message to the first read. The counts are additional public replies.

Seeds 1–500 repeat across scenarios. Both willingness settings use the same draws. The first ordinary wake assumes a check just before arrival. For each simulated response the harness proposes a distinct question to stress repeated replies, with at most six follow-ups per trial. Only the opening exchange from the beca photo uses actual feed text. The rest are fixtures. The short acknowledgment pattern is a heuristic for these examples. It can miss colloquial closings or misread a short statement.

The Worker uses the final policy with a fixed seed and reads from durable storage. This replay runs locally against fixtures and does not write to that storage.
