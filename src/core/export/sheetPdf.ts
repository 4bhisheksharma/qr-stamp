import type { SheetSettings } from '../../config/settings'
import { renderToCanvas } from '../render/canvas'
import type { Artwork } from './artwork'
import { loadPrintFonts } from './fonts'
import { cutMarks, layoutSheet } from './sheetLayout'

const DOTS_PER_MM = 600 / 25.4
const MAX_SCALE = 4

/** Lays the artwork out on a printable page. The PDF library loads the first time this runs. */
export async function createSheetPdf(artwork: Artwork, settings: SheetSettings): Promise<Blob> {
  const [{ jsPDF }] = await Promise.all([import('jspdf'), loadPrintFonts()])
  const layout = layoutSheet(settings, artwork.scene)
  const { page, piece, positions } = layout

  const pdf = new jsPDF({
    unit: 'mm',
    format: [page.width, page.height],
    orientation: page.width > page.height ? 'landscape' : 'portrait',
    compress: true,
  })
  const scale = Math.min(MAX_SCALE, (piece.width * DOTS_PER_MM) / artwork.scene.width)
  const image = renderToCanvas(artwork.scene, artwork.art, { scale }).toDataURL('image/png')
  for (const { x, y } of positions) {
    pdf.addImage(image, 'PNG', x, y, piece.width, piece.height, 'piece', 'FAST')
  }

  if (settings.cutMarks && settings.layout === 'full') {
    pdf.setDrawColor(140)
    pdf.setLineWidth(0.15)
    for (const { from, to } of cutMarks(layout)) pdf.line(from.x, from.y, to.x, to.y)
  }
  return pdf.output('blob')
}
