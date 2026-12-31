import type { Lang } from './i18n'

// Pages with an English URL of their own. Everything else has one URL and switches language in the browser.
const translated = /^\/(jalan(\/[^/?#]+)?|tentang|dulu-kini)\/?(?=[?#]|$)/

export const isEnglishPath = (path: string) => /^\/en(?=[/?#]|$)/.test(path)

/** The same page in the given language, or undefined when it has only one URL. Keeps the query and hash. */
export function pathIn(lang: Lang, path: string): string | undefined {
  const malay = isEnglishPath(path) ? path.slice(3) : path
  if (!translated.test(malay)) return undefined
  return lang === 'en' ? `/en${malay}` : malay
}
