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

export async function copyPicture(png: Blob): Promise<void> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
  } catch {
    throw new Error('This browser blocked copying. Download it instead.')
  }
}
