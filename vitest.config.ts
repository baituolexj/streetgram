import { defineConfig } from 'vitest/config'

// Plain Node tests for content and validation. The Cloudflare plugin is left out on purpose.
export default defineConfig({ test: { include: ['test/**/*.test.ts'] } })
