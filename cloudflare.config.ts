import { bindings, defineConfig, exports, triggers } from "cf/config";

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
			NPC_MODEL: bindings.text("google/gemma-4-31b-it:free"),
			NPC_DAILY_LLM_CAP: bindings.text("30"),
			// Where tokoh media requests open as GitHub issues. A private repo, so the briefs stay out of the public code repo.
			// Needs GITHUB_TOKEN (Issues: read and write on this repo only).
			NPC_REQUEST_REPO: bindings.text("baituolexj/streetgram-requests"),
			GITHUB_TOKEN: bindings.secret(),
			UPLOAD_LIMITER: bindings.rateLimit({
				namespace: "1001",
				simple: { limit: 10, period: 60 },
			}),
		},
	},
});
