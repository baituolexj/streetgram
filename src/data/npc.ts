import type { Fact, TokohId } from './tokoh'

interface ItemBase {
  id: string
  tokoh: TokohId
  publishAt: number
}
export interface NpcStatus extends ItemBase {
  kind: 'status'
  caption: string
  fact?: Fact
}
export interface NpcComment extends ItemBase {
  kind: 'comment'
  on: string
  replyTo?: string
  text: string
}
export interface NpcLike extends ItemBase {
  kind: 'like'
  on: string
}
// A picture or 10-second reel the tokoh asked for, made by a person and handed back to it.
export interface NpcPost extends ItemBase {
  kind: 'post'
  media: 'image' | 'reel'
  // R2 key under npc/<tokoh>/, served by /api/npc-media.
  file: string
  alt: string
  caption: string
  // GitHub issue number of the request.
  request: number
}
export type NpcItem = NpcStatus | NpcComment | NpcLike | NpcPost
