import type { Surface } from '../canvas'
import { renderToCanvas } from '../render/canvas'
import type { Artwork } from './artwork'
import { loadPrintFonts } from './fonts'

export async function createPng(artwork: Artwork, scale: number): Promise<Blob> {
  await loadPrintFonts()
  return toBlob(renderToCanvas(artwork.scene, artwork.art, { scale }))
}

function toBlob(surface: Surface): Promise<Blob> {
  return new Promise((resolve, reject) =>
    surface.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be made.'))),
      'image/png',
    ),
  )
}

/**
 * Copies the artwork as a picture. The clipboard is handed a promise because Safari only
 * allows writing while the click is still being handled.
 */
export async function copyPng(artwork: Artwork, scale: number): Promise<void> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': createPng(artwork, scale) })])
  } catch {
    throw new Error('This browser blocked copying. Choose PNG instead.')
  }
}
