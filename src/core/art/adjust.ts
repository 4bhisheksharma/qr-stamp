import type { Settings } from '../../config/settings'
import { createSurface, getPainter, type Surface } from '../canvas'
import { clamp } from '../math'

/** Side of the square picture that sits behind the dots, in pixels. */
export const ART_SIZE = 512

export type ArtSettings = Pick<
  Settings,
  'zoom' | 'panX' | 'panY' | 'brightness' | 'contrast' | 'saturation'
>

export interface PreparedArt {
  surface: Surface
  /** Perceived brightness of each pixel, 0 (black) to 1 (white). */
  luminance: Float32Array
}

const luma = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b

/** Crops the source to a square, applies the tone controls and measures brightness. */
export function prepareArt(source: Surface, settings: ArtSettings): PreparedArt {
  const surface = createSurface(ART_SIZE, ART_SIZE)
  const painter = getPainter(surface, { willReadFrequently: true })

  const cover = Math.max(ART_SIZE / source.width, ART_SIZE / source.height) * settings.zoom
  const width = source.width * cover
  const height = source.height * cover
  // Far enough to bring any edge of the picture into view, however much it is zoomed.
  const reach = (size: number) => Math.max(ART_SIZE, size - ART_SIZE) / 2
  painter.fillStyle = '#ffffff'
  painter.fillRect(0, 0, ART_SIZE, ART_SIZE)
  painter.drawImage(
    source,
    (ART_SIZE - width) / 2 + settings.panX * reach(width),
    (ART_SIZE - height) / 2 + settings.panY * reach(height),
    width,
    height,
  )

  const image = painter.getImageData(0, 0, ART_SIZE, ART_SIZE)
  const luminance = applyTone(image.data, settings)
  painter.putImageData(image, 0, 0)
  return { surface, luminance }
}

/** Edits RGBA pixels in place and returns the resulting brightness map. */
export function applyTone(
  pixels: Uint8ClampedArray,
  { brightness, contrast, saturation }: Pick<ArtSettings, 'brightness' | 'contrast' | 'saturation'>,
): Float32Array {
  const luminance = new Float32Array(pixels.length / 4)
  const tone = (channel: number) => (channel * brightness - 128) * contrast + 128

  for (let i = 0; i < pixels.length; i += 4) {
    const r = tone(pixels[i])
    const g = tone(pixels[i + 1])
    const b = tone(pixels[i + 2])
    const grey = luma(r, g, b)
    pixels[i] = grey + (r - grey) * saturation
    pixels[i + 1] = grey + (g - grey) * saturation
    pixels[i + 2] = grey + (b - grey) * saturation
    luminance[i / 4] = luma(pixels[i], pixels[i + 1], pixels[i + 2]) / 255
  }
  return luminance
}

/** Average picture brightness under each QR module. */
export function sampleModules(
  luminance: Float32Array,
  artSize: number,
  modules: number,
): Float32Array {
  const averages = new Float32Array(modules * modules)
  const edge = (index: number) => clamp(Math.round((index * artSize) / modules), 0, artSize)

  for (let row = 0; row < modules; row++) {
    for (let col = 0; col < modules; col++) {
      let total = 0
      let count = 0
      for (let y = edge(row); y < edge(row + 1); y++) {
        for (let x = edge(col); x < edge(col + 1); x++) {
          total += luminance[y * artSize + x]
          count++
        }
      }
      averages[row * modules + col] = count ? total / count : 1
    }
  }
  return averages
}
