import { createAI, type CloudflareLanguageModelId } from 'agents/models/ai-sdk'
import { createWorkersAI } from 'workers-ai-provider'
import { openai } from 'workers-ai-provider/openai'

export const DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it'
export const FALLBACK_MODEL = 'openrouter/free'

export interface ModelEnv {
  AI: Ai
  AI_GATEWAY_ID: string
  NPC_MODEL?: string
}

// Workers AI spends the account's free 10,000 Neurons a day first. On the Workers Free plan it
// answers 429 (code 3036) once they are gone, and the turn falls through to OpenRouter's free
// router. Both legs go through the gateway, which holds the OpenRouter key.
export function npcModel({ AI, AI_GATEWAY_ID, NPC_MODEL }: ModelEnv) {
  const openrouter = createWorkersAI({ binding: AI, providers: [openai] })(`openrouter/${FALLBACK_MODEL}`, { gateway: { id: AI_GATEWAY_ID } })
  return createAI({ binding: AI, id: AI_GATEWAY_ID })((NPC_MODEL || DEFAULT_MODEL) as CloudflareLanguageModelId, { fallback: [openrouter] })
}
