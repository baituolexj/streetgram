import { describe, expect, it } from 'vitest'
import { chatJson } from '../src/lib/llm.server'

function gatewayReturning(res: Response): Ai {
  return { gateway: () => ({ run: async () => res }) } as unknown as Ai
}

const reply = (content: string | null, finish = 'stop') =>
  new Response(JSON.stringify({ model: 'meta/muse-ember-1.1:free', choices: [{ finish_reason: finish, message: { content } }] }))

const call = (res: Response) => chatJson({ ai: gatewayReturning(res), gatewayId: 'g', model: 'm' }, 'sys', 'user')

describe('chatJson', () => {
  it('parses a fenced JSON reply', async () => {
    expect(await call(reply('```json\n{"actions":[]}\n```'))).toEqual({
      ok: true,
      reply: { actions: [] },
      model: 'meta/muse-ember-1.1:free',
    })
  })

  it('names the model and finish reason when reasoning used up the budget', async () => {
    expect(await call(reply(null, 'length'))).toEqual({
      ok: false,
      error: 'bad-json',
      detail: 'empty reply from meta/muse-ember-1.1:free (finish: length)',
    })
  })

  it('reports a 429 as rate-limited', async () => {
    expect(await call(new Response('slow down', { status: 429 }))).toEqual({
      ok: false,
      error: 'rate-limited',
      detail: 'slow down',
    })
  })
})
