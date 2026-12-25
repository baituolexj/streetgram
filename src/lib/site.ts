export const siteOrigin = 'https://streetgram.liongkj.com'
export const youtubeChannel = 'https://www.youtube.com/@liongkhaijiet5014'
export const instagramProfile = 'https://www.instagram.com/duluiwas/'

/** The https address for a plain http request to the live site, or null. Local dev stays on http. */
export function httpsRedirect(requestUrl: string): string | null {
  const url = new URL(requestUrl)
  if (url.protocol !== 'http:' || url.host !== new URL(siteOrigin).host) return null
  url.protocol = 'https:'
  return url.href
}
