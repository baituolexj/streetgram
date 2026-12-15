const FALLBACK_MODELS = ['z-ai/glm-5.3:free', 'openrouter/free']

export interface LlmConfig {
  ai: Ai
  gatewayId: string
  model: string
}

export type LlmResult =
  | { ok: true; reply: unknown; model: string }
  | { ok: false; error: 'rate-limited' | 'http' | 'bad-json'; detail: string }

function parseJson(content: string): unknown {
  const fenced = content.match(/```(?:json)?\s*([\s\S]*?)```/)
  return JSON.parse((fenced?.[1] ?? content).trim())
}

export async function chatJson(cfg: LlmConfig, system: string, user: string): Promise<LlmResult> {
  const res = await cfg.ai.gateway(cfg.gatewayId).run({
    provider: 'openrouter',
    endpoint: 'v1/chat/completions',
    headers: {},
    query: {
      model: cfg.model,
      models: FALLBACK_MODELS,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.9,
      max_tokens: 2000,
      reasoning: { effort: 'low', exclude: true },
      provider: { require_parameters: true },
    },
  })
  if (res.status === 429) return { ok: false, error: 'rate-limited', detail: await res.text() }
  if (!res.ok) return { ok: false, error: 'http', detail: `${res.status} ${(await res.text()).slice(0, 300)}` }
  const body = (await res.json()) as {
    model?: string
    choices?: Array<{ finish_reason?: string; message?: { content?: string | null } }>
  }
  const choice = body.choices?.[0]
  const content = choice?.message?.content ?? ''
  if (!content.trim()) return { ok: false, error: 'bad-json', detail: `empty reply from ${body.model} (finish: ${choice?.finish_reason})` }
  try {
    return { ok: true, reply: parseJson(content), model: body.model ?? cfg.model }
  } catch {
    return { ok: false, error: 'bad-json', detail: content.slice(0, 300) }
  }
}
