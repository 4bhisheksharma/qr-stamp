import type { SampleId, Settings } from '../../config/settings'
import { ART_SIZE, prepareArt, sampleModules } from '../art/adjust'
import { getSampleArt } from '../art/samples'
import { createQrMatrix } from '../qr/matrix'
import { buildScene } from './buildScene'

/** Settings that use one of the built-in pictures. */
export type SampleSettings = Settings & { art: SampleId }

/** Makes one finished stamp in a single go. The editor caches each of these steps instead. */
export function composeStamp(settings: SampleSettings) {
  const matrix = createQrMatrix(settings.text, settings.detail)
  if (!matrix) throw new Error('The text does not fit in a QR code')
  const art = prepareArt(getSampleArt(settings.art), settings)
  const brightness = sampleModules(art.luminance, ART_SIZE, matrix.size)
  const { scene, moduleSize } = buildScene(matrix, brightness, settings)
  return { matrix, art, scene, moduleSize }
}
