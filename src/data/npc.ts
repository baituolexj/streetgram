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
export type NpcItem = NpcStatus | NpcComment | NpcLike
