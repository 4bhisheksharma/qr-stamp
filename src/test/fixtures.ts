import { DEFAULT_SETTINGS, type SampleId, type Settings } from '../config/settings'
import { ART_SIZE, prepareArt, sampleModules } from '../core/art/adjust'
import { getSampleArt } from '../core/art/samples'
import { createQrMatrix } from '../core/qr/matrix'
import { buildScene } from '../core/scene/buildScene'

/** Runs the same steps as the app for one set of settings, using a sample picture. */
export function composeFixture(patch: Partial<Settings> & { art?: SampleId } = {}) {
  const settings: Settings = { ...DEFAULT_SETTINGS, ...patch }
  const matrix = createQrMatrix(settings.text, settings.detail)
  if (!matrix) throw new Error('Fixture text does not fit in a QR code')
  const art = prepareArt(getSampleArt(patch.art ?? 'dunes'), settings)
  const { scene, moduleSize } = buildScene(
    matrix,
    sampleModules(art.luminance, ART_SIZE, matrix.size),
    settings,
  )
  return { settings, matrix, art, scene, moduleSize }
}
