import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "streetgram",
		compatibilityDate: "2026-12-14",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "@tanstack/react-start/server-entry",
		domains: ["streetgram.liongkj.com"],
		observability: {
			enabled: true,
		},
		env: {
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
