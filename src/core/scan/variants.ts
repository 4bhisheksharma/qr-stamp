import { createSurface, getPainter, type Surface } from '../canvas'
import { renderToCanvas } from '../render/canvas'
import type { Scene } from '../scene/types'

export interface ScanImage {
  width: number
  height: number
  pixels: Uint8ClampedArray<ArrayBuffer>
}

/**
 * One way of looking at the artwork, as a few nearly identical frames. A phone sees many frames
 * as the hand moves, so a view counts as readable when any of its frames is. With only one frame,
 * good artwork can fail purely because of how its dots happen to line up with the pixels.
 */
export type ScanView = ScanImage[]

const SHARP_PIXELS_PER_MODULE = 8
const SMALL_PIXELS_PER_MODULE = [3.5, 3.7]
/** Shrinking to these and enlarging again loses about as much detail as a slightly soft camera. */
const SOFT_PIXELS_PER_MODULE = [2.5, 2.4, 2.65]

/** Scale of the default download, where fine detail such as paper grain is at its clearest. */
const DOWNLOAD_SCALE = 2

/** Four views of the artwork: up close, as downloaded, far away, and out of focus. */
export function createScanViews(scene: Scene, art: Surface, moduleSize: number): ScanView[] {
  const sharpScale = SHARP_PIXELS_PER_MODULE / moduleSize
  const sharp = renderToCanvas(scene, art, { scale: sharpScale, backdrop: '#ffffff' })
  const shrink = (pixelsPerModule: number) =>
    resize(sharp, pixelsPerModule / SHARP_PIXELS_PER_MODULE)
  return [
    [readPixels(sharp)],
    [readPixels(renderToCanvas(scene, art, { scale: DOWNLOAD_SCALE, backdrop: '#ffffff' }))],
    SMALL_PIXELS_PER_MODULE.map((size) => readPixels(shrink(size))),
    SOFT_PIXELS_PER_MODULE.map((size) => readPixels(resize(shrink(size), 2))),
  ]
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

export function readPixels(surface: Surface): ScanImage {
  const { width, height } = surface
  const { data } = getPainter(surface).getImageData(0, 0, width, height)
  return { width, height, pixels: new Uint8ClampedArray(data) }
}
