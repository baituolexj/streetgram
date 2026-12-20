# Tanya P. Ramlee · private preview

This branch builds on the street design pilot. The reader and POST endpoint are disabled by default, limited to loopback in development, and disabled in production builds. No new resources, deployment configuration, public comments, NPC events, memory, or gateway integration.

## See the local demo

Run `npm ci`, then `VITE_TANYA_PREVIEW=fixtures npm run dev -- --host 127.0.0.1`. From the URL Vite prints, open `/jalan/jalan-p-ramlee` or `/reels`. Select **Tanya P. Ramlee** and a sample question. The offline example has three attempts per minute, twenty per day in one dev process. Restarting Vite resets demo counters. The Streetgram video itself still requires a local R2 copy.

Six fixed Malay questions in `src/lib/tanya/fixtures.ts` exercise five approved facts across three topics (the former street name, Chinta, Penarek Becha). Unscripted questions have no fixture. No production retrieval scores, Malay model quality, or coverage of arbitrary questions have been measured. Run `npm test -- test/tanya.test.ts` for the contract and budget checks.

## Managed design for separate approval

Use an isolated [AI Search instance binding](https://developers.cloudflare.com/ai-search/usage/workers-binding/) as TANYA_SEARCH. The intended source is a dedicated built-in store with a single short UTF-8 text item for each record in `src/lib/tanya/corpus.ts`. Each item's key, body and custom metadata must match `key`, `text` and `metadata` exactly. Each public post fact is cross-checked against seedCatalog and the episode source. The allowlist excludes captions, research candidates, uploads, dynamic supplements and the disputed street date. No crawling, summaries, or automatic sync. The preview has no provisioning or upload code.

Use retrieval-only `search()` with vector mode, at most three chunks, a provisional 0.74 threshold, and query rewrite, reranking and cache off. Reject a changed item, weak score or missing metadata. If nothing qualifies, return the Malay no-source reply without generation. Otherwise a single direct Workers AI call to `@cf/google/gemma-4-26b-a4b-it` may select one retrieved ID or abstain, with thinking disabled and 24 output tokens. No prose from the model is shown. Each answer is the exact Malay excerpt, capped at 300 characters, with its server-selected source. This reduces fabrication risk. An irrelevant selection is still possible and must be evaluated with real Malay paraphrases before activation.

The managed adapter requires explicit approval and configuration outside this branch. Leave it disabled until all the following are verified.

- Confirm Cloudflare retention and payload logging for search and inference, effective account headroom and controls against overages. No NPC AI Gateway, external model, retries, client analytics or request-body logging. Browser questions travel in same-origin JSON POST bodies only, with 180-character and 1 KiB limits and private, no-store replies. Closing the dialog clears its contents. The client must never pass a question to a query string or share link.
- After separate authorization, export the isolated TanyaBudget class from the Worker and bind its own SQLite Durable Object namespace as TANYA_BUDGET, plus a private TANYA_VISITOR_SECRET and a TANYA_DAILY_CAP of 1–20. These are intentionally absent here. The singleton serializes synchronous reservations before search so misses and errors also count. Every visitor shares the global cap and gets three attempts per rolling minute by daily keyed IP digest. A midnight UTC alarm drops the prior day. Shared IPs share this throttle. No question or answer enters durable storage.
- Managed development also requires VITE_TANYA_PREVIEW=managed, TANYA_PRIVACY_AND_FREE_USAGE_VERIFIED=yes, the existing AI binding, and a trusted Cloudflare client IP. A flag alone cannot guarantee free usage or privacy. Validate provider compatibility, metadata and returned scores with approved non-sensitive examples in an isolated environment. Review before any production change.

## Account limits checked 20 December 2026

[AI Search pricing](https://developers.cloudflare.com/ai-search/platform/limits-pricing/) includes 1,000 semantic and 1,000 full-text queries per month per account, 5 million ingestion tokens and 10 GB-month storage. Vector queries consume the semantic allowance. AI Search covers the embedding usage. Overage for semantic search is $0.75 per 1,000 queries. A 20-per-day cap permits at most 620 searches in a 31-day month. Other workloads share the allowance.

[Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) lists 10,000 free Neurons per account per UTC day. The pinned Gemma model is listed at 9,091 Neurons per million input tokens and 27,273 per million output tokens. Workers Paid can incur charges beyond the free allowance. No paid usage, live questions, new resources or model billing changes are authorized by this preview.
