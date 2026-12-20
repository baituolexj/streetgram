import { activeTokoh } from '../data/personas'
import { tokoh, type Tokoh } from '../data/tokoh'
import template from '../mamak/index.html?raw'

type PublicActor = Pick<Tokoh, 'id' | 'name' | 'uuid' | 'routine'>

export const mamakCast = activeTokoh.map((id): PublicActor => {
  const { name, uuid, routine } = tokoh[id]
  return { id, name, uuid, routine }
})

// Keep even future names or routine labels with HTML syntax inside the inert JSON block.
export function renderMamakPage(cast: readonly PublicActor[] = mamakCast) {
  const json = JSON.stringify(cast).replace(/</g, '\\u003c')
  return template.replace('__MAMAK_ROSTER__', () => json)
}
