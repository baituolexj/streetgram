// node .agents/skills/streetgram-daily/scripts/questions.mjs "<name>" "<street>" [another spelling, title or old name]...
// Prints what Google and YouTube suggest in Malaysia for a tokoh and their street, in Malay and English.
// Suggestions show wording people use, not how many. No suggestion does not mean that nobody asks.
const [name, street, ...others] = process.argv.slice(2)
if (!name || !street) throw new Error('Give the name and the street')

const seeds = [
  ...[name, ...others].flatMap((n) => [n, `siapa ${n}`, `kenapa ${n}`, `sejarah ${n}`, `who was ${n}`, `why ${n}`]),
  street, `sejarah ${street}`, `kenapa ${street}`, `why is ${street}`,
]
async function suggest(q, site) {
  const params = new URLSearchParams({ q, client: 'firefox', hl: 'ms', gl: 'my', ie: 'utf-8', oe: 'utf-8', ...(site === 'YouTube' && { ds: 'yt' }) })
  const res = await fetch(`https://suggestqueries.google.com/complete/search?${params}`, { signal: AbortSignal.timeout(10_000) })
  if (!res.ok) throw new Error(`${site} answered ${res.status} for "${q}"`)
  return (await res.json())[1]
}

const seen = new Set()
for (const [site, list] of [['Google', seeds], ['YouTube', [name, ...others, street]]]) {
  console.log(`\n## ${site}`)
  for (const q of list) {
    const fresh = (await suggest(q, site)).filter((s) => s !== q.toLowerCase() && !seen.has(`${site} ${s}`))
    fresh.forEach((s) => seen.add(`${site} ${s}`))
    console.log(`- ${q}: ${fresh.join(' · ') || 'nothing new'}`)
  }
}
