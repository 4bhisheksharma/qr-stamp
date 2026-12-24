import type { SheetSettings } from '../../config/settings'
import { createSurface, getPainter, type Surface } from '../canvas'
import { renderToCanvas } from '../render/canvas'
import type { Artwork } from './artwork'
import { cutMarks, type SheetLayout } from './sheetLayout'

const PREVIEW_HEIGHT = 720

/** Draws the page the way it will print, at screen size. */
export function renderSheet(
  artwork: Artwork,
  layout: SheetLayout,
  { layout: kind, cutMarks: marked }: SheetSettings,
): Surface {
  const { page, piece, positions } = layout
  const scale = PREVIEW_HEIGHT / page.height
  const surface = createSurface(Math.round(page.width * scale), PREVIEW_HEIGHT)
  const p = getPainter(surface)
  p.fillStyle = '#ffffff'
  p.fillRect(0, 0, surface.width, surface.height)
  p.scale(scale, scale)

  const pieceScale = (piece.width * scale) / artwork.scene.width
  const picture = renderToCanvas(artwork.scene, artwork.art, { scale: pieceScale })
  for (const { x, y } of positions) p.drawImage(picture, x, y, piece.width, piece.height)

  if (marked && kind === 'full') {
    p.strokeStyle = '#777777'
    p.lineWidth = 0.4
    p.beginPath()
    for (const { from, to } of cutMarks(layout)) {
      p.moveTo(from.x, from.y)
      p.lineTo(to.x, to.y)
    }
    p.stroke()
  }
  return surface
}
