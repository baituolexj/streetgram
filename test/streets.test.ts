import { searchCollection } from '../src/data/collection'
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { coverPhoto, locationLink, mapsLink, streets, streetViewEmbed, streetStories } from '../src/data/streets'

const credits = readFileSync('public/img/CREDITS.txt', 'utf8')

describe.each(streets.filter(s => !s.soon))('$slug', s => {
  it('opens the same street panorama in the browser and embed', () => {
    const url = new URL(mapsLink(s))
    expect(url.searchParams.get('map_action')).toBe('pano')
    expect(s.view).toBeDefined()
    const embed = new URL(streetViewEmbed(s.view!, 'test'))
    expect(embed.pathname).toBe('/maps/embed/v1/streetview')
    expect(embed.searchParams.get('location')).toBe(url.searchParams.get('viewpoint'))
    expect(embed.searchParams.get('location')).toBe(`${s.view!.lat},${s.view!.lng}`)
    expect(embed.searchParams.get('source')).toBe('outdoor')
    const location = new URL(locationLink(s))
    expect(location.pathname).toBe('/maps/search/')
    expect(location.searchParams.get('query')).toEqual(url.searchParams.get('viewpoint'))
    expect(location.searchParams.has('map_action')).toBe(false)
  })
  it('has a credited Kini photograph and independent sourced Dulu content', () => {
    const story = streetStories[s.tokoh!]
    expect(story.photo).toMatch(/^\/img\/(street-|ipoh\.)/)
    expect(existsSync('public' + story.photo)).toBe(true)
    expect(existsSync('public' + coverPhoto(story))).toBe(true)
    expect(credits).toContain(story.photo.slice(5))
    expect(story.note.ms).toBeTruthy()
    expect(story.note.en).toBeTruthy()
    expect(new URL(story.source.href).protocol).toBe('https:')
  })
  it('shows a dated, bilingual Dulu photo with its own source and rights', () => {
    const story = streetStories[s.tokoh!]
    const old = s.old
    if (!old) throw new Error('Missing Dulu photo. Check the streetgram-dulu workflow before releasing this street.')
    expect(old.src).not.toEqual(story.photo)
    expect(existsSync('public' + old.src)).toBe(true)
    expect(old.year).toMatch(/^(c[.] )?[0-9]{4}$/)
    expect(old.caption.ms).toBeTruthy()
    expect(old.caption.en).toBeTruthy()
    expect(old.credit).toBeTruthy()
    expect(old.licence).toBeTruthy()
    expect(new URL(old.licenceUrl).protocol).toBe('https:')
    expect(new URL(old.href).protocol).toBe('https:')
    const entry = credits.split(/\n\n/).find(block => block.includes(old.src.slice(5)))
    expect(entry).toContain(old.href)
    expect(entry).toContain(old.licenceUrl.split('#')[0])
  })
})

it('a street page shows its real former name under "Nama dahulu"', () => {
  const shown = Object.fromEntries(
    streets.flatMap((s) => (s.oldName && s.tokoh ? [[s.slug, streetStories[s.tokoh].title]] : [])),
  )
  expect(shown).toEqual({
    'jalan-p-ramlee': 'Jalan Parry',
    'jalan-tun-razak': 'Jalan Pekeliling',
    'jalan-tun-sambanthan': 'Jalan Brickfields',
    'jalan-leftenan-adnan': 'Locke Road',
    'persiaran-mokhtar-dahari': 'Lebuhraya Shah Alam–Batu Arang',
    'jalan-tun-tan-cheng-lock': 'Heeren Street',
    'jalan-raja-chulan': 'Weld Road',
    'persiaran-karpal-singh': 'IJM Promenade',
    'jalan-tun-h-s-lee': 'High Street',
  })
})

describe('Dulu & Kini collection', () => {
  it('finds current and former names, place names and punctuation variants', () => {
    for (const query of ['jalan tun razak kl', 'circular road', 'Pekeliling']) {
      expect(searchCollection(query).map(entry => entry.slug)).toEqual(['jalan-tun-razak'])
    }
    expect(searchCollection('  p RAMLEE ')[0].slug).toBe('jalan-p-ramlee')
    expect(searchCollection('Parry Road')[0].slug).toBe('jalan-p-ramlee')
    expect(searchCollection('Fair Park')[0].slug).toBe('jalan-sybil-kathigasu')
    expect(searchCollection('KL').map(entry => entry.slug)).toEqual(['jalan-tun-razak', 'jalan-p-ramlee'])
    expect(searchCollection('unknown')).toHaveLength(0)
  })

  it('links each selected street to documented photographs and bilingual history', () => {
    for (const entry of searchCollection('')) {
      const street = streets.find(s => s.slug === entry.slug)!
      expect(street.old).toBeDefined()
      const story = streetStories[street.tokoh!]
      expect(story.note.ms).not.toBe(story.note.en)
      const block = credits.split(/\n\n/).find(record => record.includes(story.photo.slice(5)))
      expect(block).toContain(entry.recentCredit.href)
      expect(block).toContain(entry.recentCredit.name)
      expect(block).toContain(entry.recentCredit.licenceUrl)
    }
  })
})
