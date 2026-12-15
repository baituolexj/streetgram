import type { NpcItem } from './npc'
import { episodeText, posts, tokoh, type Comment, type PhotoPost, type StatusPost, type TokohId } from './tokoh'
import { HOUR, hourInKL, moodAt } from '../lib/time'

interface SourcedComment extends Comment {
  npc: boolean
}
export interface FeedComment extends SourcedComment {
  indented: boolean
}
export interface FeedPhoto extends Omit<PhotoPost, 'likedBy' | 'comments'> {
  likedBy: TokohId[]
  comments: FeedComment[]
}
export interface FeedStatus extends StatusPost {
  publishAt?: number
}
export interface Feed {
  photos: FeedPhoto[]
  statuses: FeedStatus[]
}

const MAX_THREADS = 6
const STATUS_LIFETIME = 24 * HOUR

function threadOneLevel(comments: SourcedComment[]): FeedComment[] {
  const byId = new Map(comments.map((c) => [c.id, c]))
  const root = (c: SourcedComment): string => {
    let cur = c
    for (let hops = 0; cur.replyTo && byId.has(cur.replyTo) && hops < comments.length; hops++) cur = byId.get(cur.replyTo)!
    return cur.id
  }
  return comments
    .filter((c) => !c.replyTo || !byId.has(c.replyTo))
    .slice(-MAX_THREADS)
    .flatMap((top) => [
      { ...top, indented: false },
      ...comments.filter((c) => c !== top && c.replyTo && root(c) === top.id).map((c) => ({ ...c, indented: true })),
    ])
}

export function feedAt(now: Date, items: NpcItem[]): Feed {
  const live = items.filter((i) => i.publishAt <= now.getTime()).sort((a, b) => a.publishAt - b.publishAt)
  const photos: FeedPhoto[] = posts
    .filter((p): p is PhotoPost => p.kind === 'photo')
    .map((p) => {
      const likedBy = [...(p.likedBy ?? [])]
      const comments: SourcedComment[] = (p.comments ?? []).map((c) => ({ ...c, npc: false }))
      for (const i of live) {
        if (i.kind === 'like' && i.on === p.id && !likedBy.includes(i.tokoh)) likedBy.push(i.tokoh)
        if (i.kind === 'comment' && i.on === p.id)
          comments.push({ id: i.id, by: i.tokoh, text: i.text, npc: true, ...(i.replyTo ? { replyTo: i.replyTo } : {}) })
      }
      return { ...p, likedBy, comments: threadOneLevel(comments) }
    })
  const npcStatuses: FeedStatus[] = live
    .filter((i) => i.kind === 'status')
    .filter((i) => now.getTime() - i.publishAt < STATUS_LIFETIME)
    .reverse()
    .map((i) => ({
      id: i.id,
      tokoh: i.tokoh,
      kind: 'status',
      mood: moodAt(tokoh[i.tokoh], hourInKL(new Date(i.publishAt))).label,
      caption: i.caption,
      publishAt: i.publishAt,
      ...(i.fact && episodeText(i.tokoh).includes(i.fact.text) ? { fact: i.fact } : {}),
    }))
  const staticStatuses = posts.filter((p): p is StatusPost => p.kind === 'status')
  return { photos, statuses: [...npcStatuses, ...staticStatuses] }
}
