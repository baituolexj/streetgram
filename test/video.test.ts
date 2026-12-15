import { describe, expect, it } from 'vitest'
import { byteRange, reelKey } from '../src/lib/video'

describe('Streetgram video delivery', () => {
  it('only exposes published reel files from the shared bucket', () => {
    expect(reelKey('yap-59efc649.mp4')).toBe('reels/yap-59efc649.mp4')
    expect(reelKey('ramlee-fa274e26.mp4')).toBe('reels/ramlee-fa274e26.mp4')
    expect(reelKey('../pending/private.mp4')).toBeNull()
    expect(reelKey('draft.mp4')).toBeNull()
  })

  it('serves the initial two-byte browser probe', () => {
    expect(byteRange('bytes=0-1', 100)).toEqual({ offset: 0, length: 2 })
  })

  it('seeks from an offset to the end without exceeding the file size', () => {
    expect(byteRange('bytes=75-', 100)).toEqual({ offset: 75, length: 25 })
    expect(byteRange('bytes=75-120', 100)).toEqual({ offset: 75, length: 25 })
  })

  it('supports reading the tail of a video', () => {
    expect(byteRange('bytes=-10', 100)).toEqual({ offset: 90, length: 10 })
  })

  it('rejects invalid and unsatisfiable ranges', () => {
    for (const range of ['bytes=100-', 'bytes=50-40', 'bytes=-0', 'bytes=-', 'bytes=0-1,4-5']) {
      expect(byteRange(range, 100)).toBeNull()
    }
  })
})
