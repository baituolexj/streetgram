import { describe, expect, test } from 'vitest'
import { streamText } from 'ai'
import { npcModel } from '../src/lib/npc-model'

const sse = (text: string) =>
  new Response(
    [{ choices: [{ index: 0, delta: { role: 'assistant', content: text } }] }, { choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] }]
      .map(c => `data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 0, model: 'm', ...c })}\n\n`)
      .join('') + 'data: [DONE]\n\n',
    { headers: { 'content-type': 'text/event-stream' } },
  )

function binding(workersAI: () => Response) {
  const calls: { via: 'run' | 'fetch'; target: string; gateway?: string; model?: string }[] = []
  const AI = {
    run: async (model: string, _body: unknown, opts: { gateway?: { id: string } }) => {
      calls.push({ via: 'run', target: model, gateway: opts.gateway?.id })
      return workersAI()
    },
    fetch: async (url: string, init: RequestInit) => {
      calls.push({ via: 'fetch', target: url, model: JSON.parse(String(init.body)).model })
      return sse('dari openrouter')
    },
  } as unknown as Ai
  return { AI, calls }
}

const say = async (AI: Ai, NPC_MODEL?: string) => {
  const r = streamText({ model: npcModel({ AI, AI_GATEWAY_ID: 'streetgram-npc', NPC_MODEL }), prompt: 'hai', maxRetries: 0 })
  return r.text
}

const outOfNeurons = () => {
  throw Object.assign(new Error('3036: You have used up your daily free allocation of 10,000 neurons.'), { status: 429 })
}

describe('npc model', () => {
  test('answers from Workers AI through the gateway while Neurons last', async () => {
    const { AI, calls } = binding(() => sse('dari workers ai'))
    expect(await say(AI)).toBe('dari workers ai')
    expect(calls).toEqual([{ via: 'run', target: '@cf/google/gemma-4-26b-a4b-it', gateway: 'streetgram-npc' }])
  })

  test('falls back to the free OpenRouter router once Workers AI runs out', async () => {
    const { AI, calls } = binding(outOfNeurons)
    expect(await say(AI)).toBe('dari openrouter')
    expect(calls).toEqual([
      { via: 'run', target: '@cf/google/gemma-4-26b-a4b-it', gateway: 'streetgram-npc' },
      { via: 'fetch', target: 'https://workers-binding.ai/ai-gateway/gateways/streetgram-npc/openrouter/v1/chat/completions', model: 'openrouter/free' },
    ])
  })

  test('NPC_MODEL picks the Workers AI model', async () => {
    const { AI, calls } = binding(() => sse('ok'))
    await say(AI, '@cf/zai-org/glm-4.7-flash')
    expect(calls[0]!.target).toBe('@cf/zai-org/glm-4.7-flash')
  })
})
