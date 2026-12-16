import { isTokohId, type TokohId } from './tokoh'

const files = import.meta.glob<string>('/docs/npc-agents/personas/*.md', { query: '?raw', import: 'default', eager: true })

const byStem = Object.fromEntries(Object.entries(files).map(([path, text]) => [path.slice(path.lastIndexOf('/') + 1, -3), text]))

export const personaFileIds = Object.keys(byStem).sort()

export const activeTokoh: TokohId[] = personaFileIds.filter(isTokohId)

export const persona = (id: TokohId): string => byStem[id] ?? ''

export const isActiveTokoh = (id: string): id is TokohId => isTokohId(id) && activeTokoh.includes(id)
