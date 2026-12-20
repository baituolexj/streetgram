import { expect, it } from 'vitest'
import config from '../cloudflare.config'

// A dry-run does not check for missing production secrets.
it('requires credentials only for configured studio and publishing endpoints', () => {
  const { env } = config.worker
  for (const [endpoint, token] of [
    ['NPC_VIDEO_ENDPOINT', 'NPC_VIDEO_TOKEN'],
    ['SOCIAL_WEBHOOK_URL', 'SOCIAL_WEBHOOK_TOKEN'],
  ] as const) {
    expect(token in env).toBe(Boolean(env[endpoint].value))
  }
  expect(env.NPC_STUDIO_CAP.value).toBe('1')
})
