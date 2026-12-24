import jsQR from 'jsqr'
import type { ScanImage } from './variants'

/** Counts how many views decode to exactly the expected text. */
export function countReadable(images: ScanImage[], expected: string): number {
  return images.filter(({ pixels, width, height }) => {
    const result = jsQR(pixels, width, height, { inversionAttempts: 'dontInvert' })
    return result?.data === expected
  }).length
}
