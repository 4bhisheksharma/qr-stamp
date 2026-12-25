import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../../config/settings'
import { createSurface, getPainter } from '../canvas'
import { ART_SIZE, prepareArt } from './adjust'

/** A black picture with white edges on its left and right. */
function edged(width: number, height: number) {
  const picture = createSurface(width, height)
  const painter = getPainter(picture)
  painter.fillStyle = '#ffffff'
  painter.fillRect(0, 0, width, height)
  painter.fillStyle = '#000000'
  painter.fillRect(width * 0.05, 0, width * 0.9, height)
  return picture
}

describe('moving the picture', () => {
  it.each([
    ['square', 400, 400, 3],
    ['wide', 1200, 300, 1],
    ['wide and zoomed', 1200, 300, 3],
  ])('brings both edges of a %s picture into view', (_, width, height, zoom) => {
    const view = (panX: number) =>
      prepareArt(edged(width, height), { ...DEFAULT_SETTINGS, zoom, panX }).luminance
    const middleRow = (ART_SIZE / 2) * ART_SIZE
    expect(view(1)[middleRow + 2]).toBeGreaterThan(0.9)
    expect(view(-1)[middleRow + ART_SIZE - 3]).toBeGreaterThan(0.9)
    expect(view(0)[middleRow + ART_SIZE / 2]).toBeLessThan(0.1)
  })
})
