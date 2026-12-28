import { describe, expect, it } from 'vitest'
import { data } from '../src/data/episodes'
import { feedAt, postAt } from '../src/data/feed'
import { footageNotice, storiesOnStreet, satireBadge, satireDisclosure, satireReels } from '../src/data/satire'
import { streetBySlug, streets } from '../src/data/streets'
import { tokohList } from '../src/data/tokoh'
import { reelKey } from '../src/lib/video'

describe('Jalan Hari Ini', () => {
  const file = 'gaji-masuk-gaji-keluar-6450fd76.mp4'

  it('allows the exact versioned filename alongside existing public videos', () => {
    expect(reelKey(file)).toBe('satire/' + file)
    for (const key of [null, 'satire/' + file, '../' + file, file.toUpperCase(),
      file.replace('6450fd76', 'deadbeef'), file + '?draft', file + '/..']) {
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

  it('pins the approved pilot master and rejects superseded cuts', () => {
    const pilot = satireReels.find(r => r.id === 'gaji-masuk-gaji-keluar')!
    expect(pilot.file).toBe(file)
    expect(pilot.sha256).toBe('6450fd767cc0ff2b294c90c20d922b203d1da9f9a5d71ffd4b192b0188d7f56b')
    expect(pilot.duration).toBe(510 / 24)
    for (const prefix of ['0c5c96f7', '32e2e9b4', 'e620fc62']) {
      expect(reelKey(pilot.id + '-' + prefix + '.mp4')).toBeNull()
    }
  })

  it('labels the street as a fictional setting in both languages', () => {
    expect(satireBadge.ms).toBe('Satira AI · Suasana rekaan')
    expect(satireBadge.en).toBe('AI satire · Fictional setting')
    expect(satireDisclosure.ms).toContain('Cerita rekaan berlatar')
    expect(satireDisclosure.en).toContain('Fictional story set on')
    expect(footageNotice.ms).toContain('bukan rakaman lokasi sebenar')
    expect(footageNotice.en).toContain('no on-location footage')
  })

  it('shows the workshop story only on the published Jalan Chan Sow Lin page', () => {
    const pilot = satireReels.find(r => r.file === file)!
    expect(pilot.street).toBe('jalan-chan-sow-lin')
    expect(pilot.setup.ms).toContain('potong besi')
    expect(pilot.setup.en).toContain('workshop')
    expect(streetBySlug(pilot.street)?.line?.ms).toContain('bengkel besi')
    expect(streets.filter(s => storiesOnStreet(s.slug).includes(pilot)).map(s => s.slug)).toEqual([pilot.street])
    expect(storiesOnStreet('unknown')).toEqual([])
  })

  it('requires a published street and bilingual setup for every reel', () => {
    for (const reel of satireReels) {
      const street = streetBySlug(reel.street)
      expect(street?.tokoh).toBeTruthy()
      expect(street?.soon).toBeFalsy()
      expect(reel.setup.ms.trim()).toBeTruthy()
      expect(reel.setup.en.trim()).toBeTruthy()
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
