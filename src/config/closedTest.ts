import type { SampleSettings } from '../core/scene/composeStamp'
import { DEFAULT_SETTINGS } from './settings'

/** The Android app is in closed testing. This is where people apply to join. */
export const CLOSED_TEST = {
  action: 'Join closed testing',
  url: 'https://app.abhishek-sharma.com.np/#qr-stamp',
} as const

/** The look of the stamp that opens that page. */
export const CLOSED_TEST_STAMP: SampleSettings = {
  ...DEFAULT_SETTINGS,
  text: CLOSED_TEST.url,
  art: 'bloom',
  ink: '#12492f',
  paper: '#e7f5cf',
  caption: 'Scan to join the test',
}
