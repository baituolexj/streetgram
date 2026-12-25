// node .agents/skills/streetgram-daily/scripts/indexnow.mjs <url>... | --all
// Tells Bing and the other IndexNow engines about new or changed live pages. --all sends the whole live sitemap.
const host = 'streetgram.liongkj.com'
const key = 'f8f28440c3c44bceee7ffb0744c8056a'

const args = process.argv.slice(2)
if (!args.length) throw new Error('Give the changed URLs, or --all')
const get = async (url) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} answered ${res.status}`)
  return res.text()
}
const urlList = args[0] === '--all'
  ? [...(await get(`https://${host}/sitemap.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  : args
if ((await get(`https://${host}/${key}.txt`)).trim() !== key) throw new Error('The key file is not live')
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, urlList }),
})
console.log(`${res.status} for ${urlList.length} URLs ${await res.text()}`)
if (!res.ok) process.exitCode = 1
