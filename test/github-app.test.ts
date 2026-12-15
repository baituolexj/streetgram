import { describe, it, expect, vi, afterEach } from 'vitest'
import { appJwt, github, githubConfigured } from '../src/lib/github-app'

const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)))
async function keys() {
  const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify'])
  const pem = `-----BEGIN PRIVATE KEY-----\n${b64(await crypto.subtle.exportKey('pkcs8', pair.privateKey))}\n-----END PRIVATE KEY-----`
  return { pair, pem }
}
const decode = (s: string) => JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})
describe('GitHub App', () => {
  it('signs a bounded RS256 JWT', async () => {
    const { pair, pem } = await keys()
    const [header, payload, signature] = (await appJwt('123', pem, 1700000000000)).split('.')
    expect(decode(header)).toEqual({ alg: 'RS256', typ: 'JWT' })
    expect(decode(payload)).toEqual({ iat: 1699999940, exp: 1700000540, iss: '123' })
    const bytes = Uint8Array.from(atob(signature.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
    expect(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pair.publicKey, bytes, new TextEncoder().encode(`${header}.${payload}`))).toBe(true)
  })
  it.each(['GITHUB_APP_ID', 'GITHUB_APP_INSTALLATION_ID', 'GITHUB_APP_PRIVATE_KEY', 'NPC_REQUEST_REPO'])(
    'disables requests without %s', async (missing) => {
      const cfg = { GITHUB_APP_ID: '1', GITHUB_APP_INSTALLATION_ID: '2', GITHUB_APP_PRIVATE_KEY: 'unused', NPC_REQUEST_REPO: 'a/b', [missing]: undefined }
      const request = vi.fn()
      vi.stubGlobal('fetch', request)
      expect(githubConfigured(cfg)).toBe(false)
      await expect(github(cfg, { get: () => undefined, put: vi.fn() }, 'repos/a/b/issues')).rejects.toThrow('not configured')
      expect(request).not.toHaveBeenCalled()
    },
  )

  it('reuses the installation token until exactly five minutes before expiry', async () => {
    const { pem } = await keys()
    const cfg = { GITHUB_APP_ID: '1', GITHUB_APP_INSTALLATION_ID: '2', GITHUB_APP_PRIVATE_KEY: pem, NPC_REQUEST_REPO: 'a/b' }
    const map = new Map<string, unknown>()
    const cache = { get: <T>(k: string) => map.get(k) as T | undefined, put: <T>(k: string, v: T) => { map.set(k, v) } }
    vi.useFakeTimers({ toFake: ['Date'] })
    const start = Date.now()
    const exchange = 'https://api.github.com/app/installations/2/access_tokens'
    const credentials: string[] = []
    let exchanges = 0
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      const auth = new Headers(init.headers).get('authorization')!
      if (url === exchange) {
        expect(init.method).toBe('POST')
        expect(auth).toMatch(/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/)
        return Response.json({ token: `token-${++exchanges}`, expires_at: new Date(Date.now() + 3600000).toISOString() })
      }
      credentials.push(auth)
      return Response.json({})
    })
    await github(cfg, cache, 'repos/a/b/issues', 'POST', { title: 'Brief' })
    vi.setSystemTime(start + 55 * 60_000 - 1)
    await github(cfg, cache, 'repos/a/b/issues/1')
    vi.setSystemTime(start + 55 * 60_000)
    await github(cfg, cache, 'repos/a/b/issues/1', 'PATCH', { state: 'closed' })
    expect(credentials).toEqual(['Bearer token-1', 'Bearer token-1', 'Bearer token-2'])
  })
})
