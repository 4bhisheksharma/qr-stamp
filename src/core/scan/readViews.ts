import { createSurface, getPainter, type Surface } from '../canvas'
import { readPixels, type ScanImage } from './variants'

/** Large enough to find a small code in a phone photo. */
export const READ_SIDE = 1800
/** A code can be found at one size and missed at another, so a few are tried. */
const SIDES = [1000, READ_SIDE, 600, 340]
/** White space added around the picture, for codes that were cropped right to their edge. */
const MARGIN = 0.08

/** Versions of a picture to look for a code in, most likely first. */
export function createReadViews(picture: Surface): ScanImage[] {
  const longest = Math.max(picture.width, picture.height)
  const scales = SIDES.map((side) => Math.min(1, side / longest))
  return [...new Set(scales)].map((scale) => {
    const width = Math.max(1, Math.round(picture.width * scale))
    const height = Math.max(1, Math.round(picture.height * scale))
    const margin = Math.round(Math.max(width, height) * MARGIN)
    const view = createSurface(width + margin * 2, height + margin * 2)
    const p = getPainter(view)
    p.fillStyle = '#ffffff'
    p.fillRect(0, 0, view.width, view.height)
    p.imageSmoothingQuality = 'high'
    p.drawImage(picture, margin, margin, width, height)
    return readPixels(view)
  })
}
