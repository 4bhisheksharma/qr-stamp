import jsQR from 'jsqr'
import type { ScanImage, ScanView } from './variants'

const decodesTo = ({ pixels, width, height }: ScanImage, expected: string) =>
  jsQR(pixels, width, height, { inversionAttempts: 'dontInvert' })?.data === expected

/** The text of the first code found, trying each image in turn. */
export function readText(images: ScanImage[]): string | null {
  for (const { pixels, width, height } of images) {
    const text = jsQR(pixels, width, height)?.data.trim()
    if (text) return text
  }
  return null
}

/** Counts the views in which at least one frame decodes to exactly the expected text. */
export function countReadable(views: ScanView[], expected: string): number {
  return views.filter((frames) => frames.some((frame) => decodesTo(frame, expected))).length
}
