import { expect, it } from 'vitest'
import { checkoutLinks } from '../src/lib/links'

it('keeps the unpublished card listing preview-only while offering the published comic', () => {
  expect(checkoutLinks({}, { cards: 'https://baituolexj.gumroad.com/l/tkpuoz' })).toEqual({
    comic: 'https://baituolexj.gumroad.com/l/zgsgqn',
  })
})

it('lets the publisher activate a card checkout from Terbit after publication', () => {
  const cards = 'https://baituolexj.gumroad.com/l/tkpuoz'
  expect(checkoutLinks({ cards }, {}).cards).toBe(cards)
})
