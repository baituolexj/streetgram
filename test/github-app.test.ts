import { describe, it, expect, vi, afterEach } from 'vitest'
import { appJwt, github } from '../src/lib/github-app'

const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)))
async function keys() {
  const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify'])
  const pem = `-----BEGIN PRIVATE KEY-----\n${b64(await crypto.subtle.exportKey('pkcs8', pair.privateKey))}\n-----END PRIVATE KEY-----`
  return { pair, pem }
}
const decode = (s: string) => JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')))
afterEach(() => vi.unstubAllGlobals())
describe('GitHub App', () => {
  it('signs a bounded RS256 JWT', async () => {
    const { pair, pem } = await keys()
    const [header, payload, signature] = (await appJwt('123', pem, 1700000000000)).split('.')
    expect(decode(header)).toEqual({ alg: 'RS256', typ: 'JWT' })
    expect(decode(payload)).toEqual({ iat: 1699999940, exp: 1700000540, iss: '123' })
    const bytes = Uint8Array.from(atob(signature.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
    expect(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pair.publicKey, bytes, new TextEncoder().encode(`${header}.${payload}`))).toBe(true)
  })
  it('reuses a token and refreshes it five minutes before expiry', async () => {
    const { pem } = await keys()
    const cfg = { GITHUB_APP_ID: '1', GITHUB_APP_INSTALLATION_ID: '2', GITHUB_APP_PRIVATE_KEY: pem, NPC_REQUEST_REPO: 'a/b' }
    const map = new Map<string, unknown>()
    const cache = { get: <T>(k: string) => map.get(k) as T | undefined, put: <T>(k: string, v: T) => { map.set(k, v) } }
    const fetchMock = vi.fn(async (url: string) => url.includes('/access_tokens') ? Response.json({ token: 'token', expires_at: new Date(Date.now() + 3600000).toISOString() }) : Response.json({}))
    vi.stubGlobal('fetch', fetchMock)
    await github(cfg, cache, 'repos/a/b/issues')
    await github(cfg, cache, 'repos/a/b/issues')
    expect(fetchMock.mock.calls.filter(([url]) => url.includes('/access_tokens'))).toHaveLength(1)
    const token = map.get('github:installation-token') as object
    map.set('github:installation-token', { ...token, expires_at: new Date(Date.now() + 299000).toISOString() })
    await github(cfg, cache, 'repos/a/b/issues')
    expect(fetchMock.mock.calls.filter(([url]) => url.includes('/access_tokens'))).toHaveLength(2)
  })
})
