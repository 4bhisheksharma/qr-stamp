import { DEFAULT_SETTINGS } from '../config/settings'
import { composeStamp, type SampleSettings } from '../core/scene/composeStamp'

/** Runs the same steps as the app for one set of settings, using a sample picture. */
export function composeFixture(patch: Partial<SampleSettings> = {}) {
  const settings: SampleSettings = { ...DEFAULT_SETTINGS, art: 'dunes', ...patch }
  return { settings, ...composeStamp(settings) }
}
