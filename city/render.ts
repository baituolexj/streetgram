import { z } from 'zod'

const text = z.string().trim().min(1)
const citySchema = z.object({
  title: text,
  lang: text,
  fictionLabel: text,
  factLabel: text,
  streets: z.array(z.object({
    name: text,
    story: text,
    fact: text,
    source: z.url({ protocol: /^https?$/ }),
  })).min(1),
})

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function renderCity(input: unknown) {
  const city = citySchema.parse(input)
  const title = escape(city.title)
  const cards = city.streets.map((street, i) => `
    <article id="street-${i + 1}">
      <h2><a href="#street-${i + 1}">${escape(street.name)}</a></h2>
      <strong>${escape(city.fictionLabel)}</strong>
      <p>${escape(street.story)}</p>
      <details>
        <summary>${escape(city.factLabel)}</summary>
        <p>${escape(street.fact)}</p>
        <a href="${escape(street.source)}">${escape(new URL(street.source).hostname)} ↗</a>
      </details>
    </article>`).join('\n')
  return `<!doctype html>
<html lang="${escape(city.lang)}" dir="auto">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
body{margin:3rem auto;padding:0 1rem;max-width:42rem;background:#faf5e9;color:#20251e;font:1.15rem/1.55 system-ui}
h1,h2{font-family:Georgia,serif;line-height:1.1;overflow-wrap:anywhere}
h1{font-size:clamp(2.6rem,8vw,4rem)}
article{margin:2rem 0;background:white;border:2px solid;border-radius:1rem;padding:1.5rem;box-shadow:4px 5px}
h2{margin:0 0 1.5rem}a,summary{color:#07594c}strong{color:#933614;font-size:.9rem}
details{border-top:1px solid #ccc;padding-top:1rem}summary{cursor:pointer;font-weight:bold}
p,a{overflow-wrap:anywhere}
</style>
<main><h1>${title}</h1>${cards}</main>
</html>`
}
