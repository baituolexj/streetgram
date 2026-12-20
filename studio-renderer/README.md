# Optional autonomous reel renderer

A small FastAPI service that makes a silent portrait MP4 from an AI-generated
still life, animated with a gentle camera movement. It is **not** a generative
video model. It provides a low-cost automatic fallback when a dedicated video
generation vendor is not available.

Build with `docker build -t streetgram-studio studio-renderer`. Run the image
with a persistent volume at `/cache`, one application process, and these
environment variables supplied by your deployment secret store:

- `CF_ACCOUNT_ID`, `CF_AI_TOKEN`: scoped Workers AI access.
- `STUDIO_TOKEN`: strong dedicated bearer token, also configured as the Worker
  `NPC_VIDEO_TOKEN` secret.
- `CACHE_DIR`: optional cache directory (default `/cache`).

Expose only the HTTPS endpoint `/render` behind a trusted reverse proxy or
Cloudflare Tunnel. Do not expose the unencrypted port to the public internet.
Set `NPC_VIDEO_ENDPOINT` in the Streetgram Worker configuration to that full
HTTPS endpoint. No provider credentials are sent to the browser.

The Workers AI/FFmpeg service is optional; direct FLUX images need only the
existing Worker AI and R2 bindings. Use realistic spending limits and staging
smoke tests before enabling the studio. Cache keys are stable per request;
a busy service answers 503 and the Streetgram cron retries within its budget.
