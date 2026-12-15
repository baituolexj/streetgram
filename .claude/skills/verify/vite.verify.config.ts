// Verification-only Vite config: same plugins as /vite.config.ts, but local Worker
// state (R2, rate limiter) goes to $VERIFY_STATE_DIR so a run never touches .wrangler/state.
import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { cloudflare } from '@cloudflare/vite-plugin'

const state = process.env.VERIFY_STATE_DIR
if (!state) throw new Error('VERIFY_STATE_DIR is not set; launch through .claude/skills/verify/bin/sgv')

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [cloudflare({ viteEnvironment: { name: 'ssr' }, remoteBindings: false, persistState: { path: state } }), tanstackStart(), viteReact()],
})
