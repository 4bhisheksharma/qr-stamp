import type { OutputScale, SheetSettings } from '../../config/settings'
import { renderToCanvas } from '../render/canvas'
import type { Artwork } from './artwork'
import { fileName } from './download'
import { createPng } from './raster'
import { layoutSheet } from './sheetLayout'
import { createSheetPdf } from './sheetPdf'
import { renderSheet } from './sheetPreview'
import { createSvg } from './vector'

/** Something the printer can feed out, and the file that goes with it. */
export interface PrintJob {
  /** Picture of the paper as it leaves the slot. */
  paper: string
  fileName: string
  /** Shown on the download button, such as "PNG". */
  type: string
  createFile: () => Promise<Blob>
}

const PAPER_SCALE = 0.6

export function stampJob(
  artwork: Artwork,
  format: 'png' | 'svg',
  scale: OutputScale,
  caption: string,
): PrintJob {
  return {
    paper: renderToCanvas(artwork.scene, artwork.art, { scale: PAPER_SCALE }).toDataURL(),
    fileName: fileName(caption, format),
    type: format.toUpperCase(),
    createFile: () => (format === 'png' ? createPng(artwork, Number(scale)) : createSvg(artwork)),
  }
}

export function sheetJob(artwork: Artwork, sheet: SheetSettings, caption: string): PrintJob {
  return {
    paper: renderSheet(artwork, layoutSheet(sheet, artwork.scene), sheet).toDataURL(),
    fileName: fileName(caption, 'pdf'),
    type: 'PDF',
    createFile: () => createSheetPdf(artwork, sheet),
  }
}
