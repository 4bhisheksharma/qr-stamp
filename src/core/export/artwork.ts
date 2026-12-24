import type { Surface } from '../canvas'
import type { Scene } from '../scene/types'

/** Everything an exporter needs to reproduce the preview. */
export interface Artwork {
  scene: Scene
  art: Surface
  /** Size of one QR module in scene units. */
  moduleSize: number
  /** Modules along one side of the code. */
  modules: number
  /** False while the text is still drawn in a fallback typeface. */
  fontsReady: boolean
}
