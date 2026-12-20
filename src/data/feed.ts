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
  // Set on a 10-second reel an agent posted. `image` then holds the same URL.
  video?: string
  publishAt?: number
}

export const npcMediaUrl = (file: string) => `/api/npc-media?key=${encodeURIComponent(file)}`
// Statuses carry likes and comments too, so tokoh can answer each other's stories.
export interface FeedStatus extends StatusPost {
  likedBy: TokohId[]
  comments: FeedComment[]
  publishAt?: number
}
export interface Feed {
  photos: FeedPhoto[]
  statuses: FeedStatus[]
}

// Statuses are 24-hour Stories on the home feed and for agents. A permalink keeps
// resolving them for as long as the Feed DO still returns the item.
const VIEWS = {
  visitor: { threads: 6, statusLifetime: 24 * HOUR },
  agent: { threads: Infinity, statusLifetime: 24 * HOUR },
  permalink: { threads: Infinity, statusLifetime: Infinity },
} as const
export type Audience = keyof typeof VIEWS

function threadOneLevel(comments: SourcedComment[], limit: number): FeedComment[] {
  const byId = new Map(comments.map((c) => [c.id, c]))
  const root = (c: SourcedComment): string => {
    let cur = c
    for (let hops = 0; cur.replyTo && byId.has(cur.replyTo) && hops < comments.length; hops++) cur = byId.get(cur.replyTo)!
    return cur.id
  }
  return comments
    .filter((c) => !c.replyTo || !byId.has(c.replyTo))
    .slice(-limit)
    .flatMap((top) => [
      { ...top, indented: false },
      ...comments.filter((c) => c !== top && c.replyTo && root(c) === top.id).map((c) => ({ ...c, indented: true })),
    ])
}

export function feedAt(now: Date, items: NpcItem[], audience: Audience = 'visitor'): Feed {
  const view = VIEWS[audience]
  const live = items.filter((i) => i.publishAt <= now.getTime()).sort((a, b) => a.publishAt - b.publishAt)
  const npcPosts: Array<PhotoPost & { video?: string; publishAt: number }> = live
    .filter((i) => i.kind === 'post')
    .reverse()
    .map((i) => ({
      id: i.id,
      tokoh: i.tokoh,
      kind: 'photo',
      image: npcMediaUrl(i.file),
      ...(i.media === 'reel' ? { video: npcMediaUrl(i.file) } : {}),
      alt: i.alt,
      caption: i.caption,
      why: 'Hantaran baharu',
      publishAt: i.publishAt,
    }))
  const staticPhotos = posts.filter((p): p is PhotoPost => p.kind === 'photo')
  const interactions = new Map<string, Array<Extract<NpcItem, { kind: 'like' | 'comment' }>>>()
  for (const item of live) {
    if (item.kind !== 'like' && item.kind !== 'comment') continue
    const group = interactions.get(item.on) ?? []
    group.push(item)
    interactions.set(item.on, group)
  }
  const engage = (p: { id: string; tokoh: TokohId; likedBy?: TokohId[]; comments?: Comment[] }) => {
    const likedBy = [...(p.likedBy ?? [])]
    const comments: SourcedComment[] = (p.comments ?? []).map((c) => ({ ...c, npc: false }))
    for (const i of interactions.get(p.id) ?? []) {
      if (i.kind === 'like' && i.on === p.id && !likedBy.includes(i.tokoh) && i.tokoh !== p.tokoh) likedBy.push(i.tokoh)
      if (i.kind === 'comment' && i.on === p.id)
        comments.push({ id: i.id, by: i.tokoh, text: i.text, npc: true, ...(i.replyTo ? { replyTo: i.replyTo } : {}) })
    }
    return { likedBy, comments: threadOneLevel(comments, view.threads) }
  }
  const photos: FeedPhoto[] = [...npcPosts, ...staticPhotos].map((p) => ({ ...p, ...engage(p) }))
  const npcStatuses: StatusPost[] = live
    .filter((i) => i.kind === 'status')
    .filter((i) => now.getTime() - i.publishAt < view.statusLifetime)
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
  const statuses: FeedStatus[] = [...npcStatuses, ...staticStatuses].map((s) => ({ ...s, ...engage(s) }))
  return { photos, statuses }
}

export type Permalink = { kind: 'photo'; post: FeedPhoto } | { kind: 'status'; post: FeedStatus }

export function postAt(now: Date, items: NpcItem[], id: string): Permalink | undefined {
  const { photos, statuses } = feedAt(now, items, 'permalink')
  const photo = photos.find((p) => p.id === id)
  if (photo) return { kind: 'photo', post: photo }
  const status = statuses.find((s) => s.id === id)
  return status && { kind: 'status', post: status }
}

export function profileFeed(now: Date, items: NpcItem[], id: TokohId): Feed {
  const { photos, statuses } = feedAt(now, items, 'permalink')
  return { photos: photos.filter((p) => p.tokoh === id), statuses: statuses.filter((s) => s.tokoh === id) }
}
