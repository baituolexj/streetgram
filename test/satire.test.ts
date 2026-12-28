import { describe, expect, it } from 'vitest'
import { data } from '../src/data/episodes'
import { feedAt, postAt } from '../src/data/feed'
import { satireBadge, satireDisclosure, satireReels } from '../src/data/satire'
import { streetBySlug, streets } from '../src/data/streets'
import { tokohList } from '../src/data/tokoh'
import { reelKey } from '../src/lib/video'

describe('Jalan Hari Ini', () => {
  const file = 'gaji-masuk-gaji-keluar-0c5c96f7.mp4'

  it('allows the exact versioned filename alongside existing public videos', () => {
    expect(reelKey(file)).toBe('satire/' + file)
    for (const key of [null, 'satire/' + file, '../' + file, file.toUpperCase(),
      file.replace('0c5c96f7', 'deadbeef'), file + '?draft', file + '/..']) {
      expect(reelKey(key)).toBeNull()
    }
    for (const { reel } of tokohList) {
      if (reel.file) expect(reelKey(reel.file)).toBe('reels/' + reel.file)
    }
    for (const reel of satireReels) {
      expect(reel.file).toBe(reel.id + '-' + reel.sha256.slice(0, 8) + '.mp4')
      expect(reelKey(reel.file)).toBe('satire/' + reel.file)
    }
  })

  it('discloses fiction in both languages and keeps the pilot city-only', () => {
    expect(satireBadge.ms).toBe('Satira AI · Suasana rekaan')
    expect(satireBadge.en).toBe('AI satire · Fictional setting')
    expect(satireDisclosure.ms).toContain('Kisah rekaan')
    expect(satireDisclosure.en).toContain('fictional')
    const pilot = satireReels.find(r => r.file === file)!
    expect(pilot.city).toBe('Kuala Lumpur')
    expect(pilot.inspiredByStreet).toBeUndefined()
  })

  it('links only to mapped cities and active inspirational streets in that city', () => {
    for (const reel of satireReels) {
      expect(streets.some(s => s.tokoh && (s.city ?? 'Kuala Lumpur') === reel.city)).toBe(true)
      if (reel.inspiredByStreet !== undefined) {
        const street = streetBySlug(reel.inspiredByStreet)
        expect(street?.tokoh).toBeTruthy()
        expect(street?.city ?? 'Kuala Lumpur').toBe(reel.city)
      }
    }
  })

  it('keeps editorial reels outside history, tokoh, posts and permalinks', () => {
    const now = new Date('2026-12-01T12:00:00Z')
    const history = JSON.stringify([data, tokohList, feedAt(now, [])])
    for (const reel of satireReels) {
      expect(history).not.toContain(reel.id)
      expect(history).not.toContain(reel.title.ms)
      expect(postAt(now, [], reel.id)).toBeUndefined()
    }
  })
})
