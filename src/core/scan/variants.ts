import { createSurface, getPainter, type Surface } from '../canvas'
import { renderToCanvas } from '../render/canvas'
import type { Scene } from '../scene/types'

export interface ScanImage {
  width: number
  height: number
  pixels: Uint8ClampedArray<ArrayBuffer>
}

const SHARP_PIXELS_PER_MODULE = 8
const SMALL_PIXELS_PER_MODULE = 3.5
/** Shrinking to this and enlarging again loses about as much detail as a slightly soft camera. */
const SOFT_PIXELS_PER_MODULE = 2.5

/** Three views of the artwork, from easy to hard: up close, far away, and out of focus. */
export function createScanVariants(scene: Scene, art: Surface, moduleSize: number): ScanImage[] {
  const sharpScale = SHARP_PIXELS_PER_MODULE / moduleSize
  const sharp = renderToCanvas(scene, art, { scale: sharpScale, backdrop: '#ffffff' })
  const small = resize(sharp, SMALL_PIXELS_PER_MODULE / SHARP_PIXELS_PER_MODULE)
  const reduced = resize(sharp, SOFT_PIXELS_PER_MODULE / SHARP_PIXELS_PER_MODULE)
  const soft = resize(reduced, 2)
  return [sharp, small, soft].map(readPixels)
}

function resize(source: Surface, factor: number): Surface {
  const width = Math.round(source.width * factor)
  const height = Math.round(source.height * factor)
  const target = createSurface(width, height)
  const p = getPainter(target)
  p.imageSmoothingEnabled = true
  p.imageSmoothingQuality = 'high'
  p.drawImage(source, 0, 0, width, height)
  return target
}

function readPixels(surface: Surface): ScanImage {
  const { width, height } = surface
  const { data } = getPainter(surface).getImageData(0, 0, width, height)
  return { width, height, pixels: new Uint8ClampedArray(data) }
}
