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
    expect(story.photo).toMatch(/^\/img\/(street-|ipoh\.|ramlee-sign\.)/)
    expect(existsSync('public' + story.photo)).toBe(true)
    expect(existsSync('public' + coverPhoto(story))).toBe(true)
    expect(credits).toContain(story.photo.slice(5))
    expect(story.note.ms).toBeTruthy()
    expect(story.note.en).toBeTruthy()
    expect(new URL(story.source.href).protocol).toBe('https:')
    if (s.old) {
      expect(s.old.src).not.toEqual(story.photo)
      expect(existsSync('public' + s.old.src)).toBe(true)
      expect(s.old.href).toBeTruthy()
    }
  })
})
