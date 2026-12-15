import { describe, expect, it } from 'vitest'
import { feedAt } from '../src/data/feed'
import type { NpcItem } from '../src/data/npc'

const kl = (local: string) => new Date(`${local.replace(' ', 'T')}:00+08:00`)
const at = (local: string) => kl(local).getTime()

describe('feedAt', () => {
  const items: NpcItem[] = [
    { id: 'razak-like-1', tokoh: 'razak', kind: 'like', publishAt: at('2026-12-15 10:00'), on: 'yap-jalan' },
    { id: 'yap-k-1', tokoh: 'yap', kind: 'comment', publishAt: at('2026-12-15 10:00'), on: 'yap-jalan', replyTo: 'yap-jalan-k1', text: 'Kelab ni makin ramai ahli.' },
    { id: 'razak-k-1', tokoh: 'razak', kind: 'comment', publishAt: at('2026-12-15 11:00'), on: 'yap-jalan', replyTo: 'yap-k-1', text: 'Saya pun ada satu jalan.' },
    { id: 'ramlee-s-1', tokoh: 'ramlee', kind: 'status', publishAt: at('2026-12-15 11:30'), caption: 'Take pertama pagi ni.' },
    { id: 'ramlee-s-2', tokoh: 'ramlee', kind: 'status', publishAt: at('2026-12-16 11:30'), caption: 'Esok punya cerita.' },
    { id: 'yap-k-2', tokoh: 'yap', kind: 'comment', publishAt: at('2026-12-16 11:30'), on: 'ramlee-jalan', text: 'Belum masa.' },
  ]
  const feed = feedAt(kl('2026-12-15 12:00'), items)
  const yapJalan = feed.photos.find((p) => p.id === 'yap-jalan')!

  it('with no NPC items shows the static posts unchanged', () => {
    const plain = feedAt(kl('2026-12-15 12:00'), [])
    expect(plain.photos.find((p) => p.id === 'yap-jalan')!.likedBy).toEqual(['ramlee'])
    expect(plain.statuses.map((s) => s.id)).toEqual(['razak-kebun', 'yap-kerja', 'ramlee-take', 'ramlee-lepak'])
  })
  it('adds published likes after the static ones', () => {
    expect(yapJalan.likedBy).toEqual(['ramlee', 'razak'])
  })
  it('threads replies one level under the comment they answer, replies to replies included', () => {
    expect(yapJalan.comments.map((c) => [c.id, c.by, c.indented])).toEqual([
      ['yap-jalan-k1', 'ramlee', false],
      ['yap-k-1', 'yap', true],
      ['razak-k-1', 'razak', true],
    ])
  })
  it('leaves out items whose publishAt is still in the future', () => {
    expect(feed.photos.find((p) => p.id === 'ramlee-jalan')!.comments.map((c) => c.id)).toEqual(['ramlee-jalan-k1'])
    expect(feed.statuses.map((s) => s.id)).toEqual(['ramlee-s-1', 'razak-kebun', 'yap-kerja', 'ramlee-take', 'ramlee-lepak'])
  })
  it('derives a status mood from the routine at its KL publish time', () => {
    expect(feed.statuses[0]).toEqual({ id: 'ramlee-s-1', tokoh: 'ramlee', kind: 'status', mood: '🎬 Di set', caption: 'Take pertama pagi ni.' })
  })
  it('shows the future items once their time comes', () => {
    const later = feedAt(kl('2026-12-16 12:00'), items)
    expect(later.statuses[0]!.caption).toBe('Esok punya cerita.')
    expect(later.photos.find((p) => p.id === 'ramlee-jalan')!.comments.map((c) => c.text)).toEqual([
      'Batu-bata kami kekal lama, tapi lagu tuan lagi ramai orang hafal.',
      'Belum masa.',
    ])
  })
})
