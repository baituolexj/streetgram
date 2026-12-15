export interface GithubAppConfig {
  GITHUB_APP_ID?: string
  GITHUB_APP_INSTALLATION_ID?: string
  GITHUB_APP_PRIVATE_KEY?: string
  NPC_REQUEST_REPO?: string
}

type Cache = { get<T>(key: string): T | undefined; put<T>(key: string, value: T): void }
type Token = { token: string; expires_at: string; installation: string; app: string }

export function githubConfigured<T extends GithubAppConfig>(c: T): c is T & Required<GithubAppConfig> {
  return !!(c.GITHUB_APP_ID && c.GITHUB_APP_INSTALLATION_ID && c.GITHUB_APP_PRIVATE_KEY && c.NPC_REQUEST_REPO)
}

const base64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
const encode = (value: unknown) => base64url(new TextEncoder().encode(JSON.stringify(value)))

export async function appJwt(id: string, pem: string, now = Date.now()): Promise<string> {
  const der = atob(pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, ''))
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(der, c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const iat = Math.floor(now / 1000) - 60
  const payload = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({ iat, exp: iat + 600, iss: id })}`
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(payload))
  return `${payload}.${base64url(new Uint8Array(signature))}`
}

export async function github(c: GithubAppConfig, cache: Cache, path: string, method = 'GET', body?: unknown): Promise<Response> {
  if (!githubConfigured(c)) throw new Error('GitHub App not configured')
  const { GITHUB_APP_ID: app, GITHUB_APP_INSTALLATION_ID: installation } = c
  let token = cache.get<Token>('github:installation-token')
  const fresh = token && Date.parse(token.expires_at) > Date.now() + 5 * 60_000
  if (!token || !fresh || token.app !== app || token.installation !== installation) {
    const jwt = await appJwt(app, c.GITHUB_APP_PRIVATE_KEY)
    const res = await fetch(`https://api.github.com/app/installations/${encodeURIComponent(installation)}/access_tokens`, {
      method: 'POST', headers: { authorization: `Bearer ${jwt}`, accept: 'application/vnd.github+json', 'user-agent': 'streetgram-npc' },
    })
    if (!res.ok) throw new Error(`GitHub App token exchange failed: ${res.status}`)
    const result = await res.json() as { token: string; expires_at: string }
    if (!result.token || !Number.isFinite(Date.parse(result.expires_at))) throw new Error('Invalid GitHub App token response')
    token = { token: result.token, expires_at: result.expires_at, app, installation }
    cache.put('github:installation-token', token)
  }
  return fetch(`https://api.github.com/${path}`, {
    method, headers: { authorization: `Bearer ${token.token}`, accept: 'application/vnd.github+json', 'user-agent': 'streetgram-npc', 'content-type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
}
