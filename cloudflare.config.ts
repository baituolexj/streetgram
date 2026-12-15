import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
	worker: {
		name: "streetgram",
		compatibilityDate: "2026-12-14",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "./src/server.ts",
		domains: ["streetgram.liongkj.com"],
		// Hourly: sync the channel's Shorts to tokoh (src/lib/reels.server.ts).
		triggers: [triggers.scheduled({ schedule: "17 * * * *" })],
		observability: {
			enabled: true,
		},
		env: {
			// The YouTube channel to sync Shorts from (the UC… id). Public, not a secret.
			YT_CHANNEL_ID: bindings.text(""), // set to your UC… channel id
			UPLOADS: bindings.r2({
				name: "streetgram-uploads",
			}),
			UPLOAD_LIMITER: bindings.rateLimit({
				namespace: "1001",
				simple: { limit: 10, period: 60 },
			}),
		},
	},
});
