import type { NpcItem } from './npc'
import { posts, tokoh, type Comment, type PhotoPost, type StatusPost, type TokohId } from './tokoh'
import { hourInKL, moodAt } from '../lib/time'

export interface FeedComment extends Comment {
  indented: boolean
}
export interface FeedPhoto extends Omit<PhotoPost, 'likedBy' | 'comments'> {
  likedBy: TokohId[]
  comments: FeedComment[]
}
export interface Feed {
  photos: FeedPhoto[]
  statuses: StatusPost[]
}

function threadOneLevel(comments: Comment[]): FeedComment[] {
  const byId = new Map(comments.map((c) => [c.id, c]))
  const root = (c: Comment): string => {
    let cur = c
    for (let hops = 0; cur.replyTo && byId.has(cur.replyTo) && hops < comments.length; hops++) cur = byId.get(cur.replyTo)!
    return cur.id
  }
  const out: FeedComment[] = []
  for (const top of comments.filter((c) => !c.replyTo || !byId.has(c.replyTo))) {
    out.push({ ...top, indented: false })
    for (const c of comments) if (c !== top && c.replyTo && root(c) === top.id) out.push({ ...c, indented: true })
  }
  return out
}

export function feedAt(now: Date, items: NpcItem[]): Feed {
  const live = items.filter((i) => i.publishAt <= now.getTime()).sort((a, b) => a.publishAt - b.publishAt)
  const photos: FeedPhoto[] = posts
    .filter((p): p is PhotoPost => p.kind === 'photo')
    .map((p) => {
      const likedBy = [...(p.likedBy ?? [])]
      const comments = [...(p.comments ?? [])]
      for (const i of live) {
        if (i.kind === 'like' && i.on === p.id && !likedBy.includes(i.tokoh)) likedBy.push(i.tokoh)
        if (i.kind === 'comment' && i.on === p.id)
          comments.push(i.replyTo ? { id: i.id, by: i.tokoh, text: i.text, replyTo: i.replyTo } : { id: i.id, by: i.tokoh, text: i.text })
      }
      return { ...p, likedBy, comments: threadOneLevel(comments) }
    })
  const npcStatuses: StatusPost[] = live
    .filter((i) => i.kind === 'status')
    .reverse()
    .map((i) => ({
      id: i.id,
      tokoh: i.tokoh,
      kind: 'status',
      mood: moodAt(tokoh[i.tokoh], hourInKL(new Date(i.publishAt))).label,
      caption: i.caption,
      ...(i.fact ? { fact: i.fact } : {}),
    }))
  const staticStatuses = posts.filter((p): p is StatusPost => p.kind === 'status')
  return { photos, statuses: [...npcStatuses, ...staticStatuses] }
}
