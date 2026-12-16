import { decide } from '../src/lib/npc-life'
import { describe, expect, it } from 'vitest'
import { feedAt } from '../src/data/feed'
import type { NpcItem } from '../src/data/npc'
import { deliveryNote, issueBody, issueTitle, npcMediaType, parseMediaKey } from '../src/lib/npc-media'
import { factsFor, WakeTurn } from '../src/lib/npc'

const now = new Date('2026-12-15T10:00:00+08:00')

describe('media keys', () => {
  it('reads tokoh, request and media from the R2 key', () => {
    expect(parseMediaKey('npc/b9120274-a3c9-4210-8781-989fc7761407/12.jpg')).toEqual({ tokoh: 'yap', request: 12, media: 'image' })
    expect(parseMediaKey('npc/3a545d2e-f3e6-4e6e-89cb-0cfe03ad7081/3.mp4')).toEqual({ tokoh: 'ramlee', request: 3, media: 'reel' })
    expect(npcMediaType('npc/b9120274-a3c9-4210-8781-989fc7761407/12.webp')).toBe('image/webp')
  })
  it('serves existing slug files but refuses them for new deliveries', () => {
    expect(npcMediaType('npc/yap/12.jpg')).toBe('image/jpeg')
    expect(npcMediaType('npc/ramlee/3.mp4')).toBe('video/mp4')
    expect(parseMediaKey('npc/yap/12.jpg')).toBeNull()
  })
  it('refuses other prefixes, unknown tokoh and other file types', () => {
    const y = 'npc/b9120274-a3c9-4210-8781-989fc7761407'
    for (const k of ['npc/unknown/12.jpg', 'npc/constructor/12.jpg', 'approved/b9120274-a3c9-4210-8781-989fc7761407/1.jpg', 'npc/00000000-0000-4000-8000-000000000000/1.jpg', `${y}/1.gif`, `${y}/../x.jpg`, `${y}/abc.jpg`]) {
      expect(parseMediaKey(k), k).toBeNull()
      expect(npcMediaType(k), k).toBeNull()
    }
  })
})

describe('request issue', () => {
  const req = { media: 'image' as const, idea: 'Tangan memegang bata | panas, kirim salam @p.ramlee', caption: 'Bata lagi.' }
  it('never pings a GitHub account and keeps table cells whole', () => {
    const body = issueBody('yap', req, 'https://example.test')
    expect(body).not.toMatch(/(^|[^`​])@[a-z]/m)
    expect(body).toContain('\\|')
    expect(issueTitle('yap', req)).not.toMatch(/@[a-z]/)
  })
  it('labels the issue reader with the handle and points the delivery at the UUID key', () => {
    const body = issueBody('yap', req, 'https://example.test')
    expect(body).toContain('(Yap Ah Loy) asked for a picture')
    expect(body).toContain('curl -X POST "https://example.test/api/admin/npc-deliver?key=npc/b9120274-a3c9-4210-8781-989fc7761407/<this issue number>.jpg"')
  })
  it('adds the no-likeness rule for P. Ramlee only', () => {
    expect(issueBody('ramlee', req, 'https://example.test')).toContain('no realistic face')
    expect(issueBody('yap', req, 'https://example.test')).not.toContain('no realistic face')
  })
  it('tells the agent which request is ready', () => {
    expect(deliveryNote({ request: 4, media: 'reel', file: 'npc/yap/4.mp4', alt: 'Hujan di Medan Pasar.' })).toContain('post_media, request 4')
  })
})

describe('agent media in the feed and the wake', () => {
  it('shows a media post as a feed photo that others can like', () => {
    const items: NpcItem[] = [
      { id: 'yap-media-4', tokoh: 'yap', kind: 'post', publishAt: now.getTime() - 1000, media: 'reel', file: 'npc/yap/4.mp4', alt: 'Hujan.', caption: 'Hujan lagi.', request: 4 },
      { id: 'ramlee-l-1', tokoh: 'ramlee', kind: 'like', publishAt: now.getTime() - 500, on: 'yap-media-4' },
    ]
    const photo = feedAt(now, items).photos[0]!
    expect(photo.id).toBe('yap-media-4')
    expect(photo.video).toBe('/api/npc-media?key=npc%2Fyap%2F4.mp4')
    expect(photo.likedBy).toEqual(['ramlee'])
  })
  it('counts a media request and a post against the two-action cap', () => {
    const t = new WakeTurn({ self: 'yap', feed: feedAt(now, []), facts: factsFor('yap'), now, decision: decide('yap', now, feedAt(now, []), [], undefined, true) })
    expect(t.reserveRequest()).toBeNull()
    expect(t.reserveRequest()).toMatch(/^Ditolak/)
    const d = { request: 4, media: 'image' as const, file: 'npc/yap/4.jpg', alt: 'Bata.' }
    expect(typeof t.addPost(d, 'Bata pagi ni.')).toBe('object')
    expect(t.addPost(d, 'Lagi.')).toMatch(/^Ditolak/)
    expect(t.apply({ type: 'like', post: 'ramlee-beca' })).toMatch(/^Ditolak/)
  })
  it('rejects a media caption that breaks the text rules', () => {
    const t = new WakeTurn({ self: 'yap', feed: feedAt(now, []), facts: factsFor('yap'), now, decision: decide('yap', now, feedAt(now, []), [], undefined, true) })
    expect(t.addPost({ request: 4, media: 'image', file: 'npc/yap/4.jpg', alt: 'Bata.' }, 'Dibina 1881')).toMatch(/^Ditolak/)
  })
})
