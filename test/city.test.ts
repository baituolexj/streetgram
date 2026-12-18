import { expect, test } from 'vitest'
import { renderCity } from '../city/render.ts'

const street = { name: 'High Street', story: 'A market', fact: 'Opened in 1900', source: 'https://example.org/archive' }
const city = { title: 'Port', lang: 'en', fictionLabel: 'Fiction', factLabel: 'History', streets: [street] }

test('each entry requires a link to a public source over HTTP or HTTPS', () => {
  expect(() => renderCity({ ...city, streets: [street, { ...street, source: 'javascript:alert(1)' }] })).toThrow(/source/)
})

test('community stories display as text alongside the evidence', () => {
  const html = renderCity({ ...city, streets: [{ ...street, story: '<script>alert(1)</script>' }] })
  expect(html).toContain('&lt;script&gt;')
  expect(html).toContain(street.fact)
  expect(html).toContain(street.source)
})
