import { expect, test } from 'vitest'
import { httpsRedirect } from '../src/lib/site'

test('plain http on the live site moves to the same https page', () => {
  expect(httpsRedirect('http://streetgram.liongkj.com/jalan/jalan-p-ramlee?lang=en')).toBe(
    'https://streetgram.liongkj.com/jalan/jalan-p-ramlee?lang=en',
  )
})

test('https, local dev and other hosts are left alone', () => {
  expect(httpsRedirect('https://streetgram.liongkj.com/')).toBeNull()
  expect(httpsRedirect('http://localhost:3101/')).toBeNull()
  expect(httpsRedirect('http://streetgram.example.workers.dev/')).toBeNull()
})
