import { beforeEach, describe, expect, it, vi } from 'vitest'
import { forgetPicture, MAX_PICTURES, readSaved, savePicture } from './savedPictures'

const picture = (n: number, size = 10) =>
  ({ id: `upload-${n}`, url: `data:image/jpeg;base64,${'A'.repeat(size)}` }) as const

/** Local storage that refuses to hold more than `room` characters. */
function stubStorage(room = Infinity) {
  const items = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (value.length > room) throw new Error('QuotaExceededError')
      items.set(key, value)
    },
  })
  return items
}

beforeEach(() => void stubStorage())

describe('saved pictures', () => {
  it('keeps pictures in order and forgets the one asked for', () => {
    for (const n of [1, 2, 3]) savePicture(picture(n))
    forgetPicture('upload-2')
    expect(readSaved()).toEqual([picture(1), picture(3)])
  })

  it('keeps only the latest few', () => {
    for (let n = 0; n <= MAX_PICTURES; n++) savePicture(picture(n))
    expect(readSaved()).toHaveLength(MAX_PICTURES)
    expect(readSaved()[0].id).toBe('upload-1')
  })

  it('reports a picture that does not fit and leaves the others alone', () => {
    stubStorage(200)
    expect(savePicture(picture(1))).toBe(true)
    expect(savePicture(picture(2, 500))).toBe(false)
    expect(readSaved()).toEqual([picture(1)])
  })

  it('ignores damaged contents', () => {
    const items = stubStorage()
    savePicture(picture(1))
    const [key] = items.keys()
    items.set(key, '{oops')
    expect(readSaved()).toEqual([])
    items.set(key, JSON.stringify([null, 4, { id: 'x' }, { id: 'upload-9', url: 7 }, picture(1)]))
    expect(readSaved()).toEqual([picture(1)])
  })

  it('works when storage is blocked', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(readSaved()).toEqual([])
    expect(savePicture(picture(1))).toBe(false)
    expect(forgetPicture('upload-1')).toBe(true)
  })
})
