import { bindings, defineConfig, exports, triggers } from "cf/config";

// cf treats every declared secret as required, including those for disabled integrations.
const videoEndpoint = "";
const socialWebhook = "";

export default defineConfig({
	worker: {
		name: "streetgram",
		compatibilityDate: "2026-12-14",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "./src/server.ts",
		domains: ["streetgram.liongkj.com"],
		triggers: [triggers.scheduled({ schedule: "17 * * * *" })],
		observability: {
			enabled: true,
		},
		exports: {
			Feed: exports.durableObject({ storage: "sqlite" }),
			Tokoh: exports.durableObject({ storage: "sqlite" }),
			World: exports.durableObject({ storage: "sqlite" }),
		},
		env: {
			// The YouTube channel to sync Shorts from (the UC… id). Public, not a secret.
			YT_CHANNEL_ID: bindings.text("UCZP0cMiZar-BivZEi44_f-A"), // @liongkhaijiet5014
			// Admin token for /admin. Locally from .dev.vars, in production `cf secret put ADMIN_TOKEN`.
			ADMIN_TOKEN: bindings.secret(),
			UPLOADS: bindings.r2({
				name: "streetgram-uploads",
			}),
			// Cloudflare Images: resizes approved photos from R2 on the fly (/api/photos?key=…&w=…).
			IMAGES: bindings.images(),
			AI: bindings.ai(),
			AI_GATEWAY_ID: bindings.text("streetgram-npc"),
			NPC_MODEL: bindings.text("@cf/google/gemma-4-26b-a4b-it"),
			NPC_DAILY_LLM_CAP: bindings.text("2"),
			// One automatic media generation attempt per UTC day across the cast. Set 0 to stop.
			NPC_STUDIO_CAP: bindings.text("1"),
			NPC_VIDEO_ENDPOINT: bindings.text(videoEndpoint),
			...(videoEndpoint ? { NPC_VIDEO_TOKEN: bindings.secret() } : {}),
			SOCIAL_WEBHOOK_URL: bindings.text(socialWebhook),
			...(socialWebhook ? { SOCIAL_WEBHOOK_TOKEN: bindings.secret() } : {}),
			// Where tokoh media requests open as GitHub issues. A private repo, so the briefs stay out of the public code repo.
			// Opened by the streetgram-npc GitHub App, installed on this repo only with Issues: read and write.
			NPC_REQUEST_REPO: bindings.text("baituolexj/streetgram-requests"),
			GITHUB_APP_ID: bindings.secret(),
			GITHUB_APP_INSTALLATION_ID: bindings.secret(),
			// PKCS#8 PEM (openssl pkcs8 -topk8 -nocrypt).
			GITHUB_APP_PRIVATE_KEY: bindings.secret(),
			UPLOAD_LIMITER: bindings.rateLimit({
				namespace: "1001",
				simple: { limit: 10, period: 60 },
			}),
		},
	},
});
