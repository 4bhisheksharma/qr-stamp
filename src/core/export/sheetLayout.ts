import type { PageSize, SheetSettings } from '../../config/settings'
import type { Point } from '../scene/types'

/** All measurements are in millimetres. */
const PAGES: Record<PageSize, { width: number; height: number }> = {
  a4: { width: 210, height: 297 },
  letter: { width: 215.9, height: 279.4 },
}
const MARGIN = 12
const GAP = 5
const GAP_WITH_MARKS = 8
const MARK_OFFSET = 1
const MARK_LENGTH = 2.5

/** Below this printed size, phones start to struggle with individual modules. */
export const MIN_MODULE_MM = 0.5

export interface SheetLayout {
  page: { width: number; height: number }
  piece: { width: number; height: number }
  /** Top-left corner of each piece. */
  positions: Point[]
}

export interface Line {
  from: Point
  to: Point
}

/** Fits as many pieces as possible on the page, centred. */
export function layoutSheet(
  settings: SheetSettings,
  scene: { width: number; height: number },
): SheetLayout {
  const width = Number(settings.width)
  const piece = { width, height: (width * scene.height) / scene.width }
  if (settings.layout === 'single') return { page: piece, piece, positions: [{ x: 0, y: 0 }] }

  const page = PAGES[settings.page]
  const gap = settings.cutMarks ? GAP_WITH_MARKS : GAP
  const fit = (space: number, size: number) =>
    Math.max(1, Math.floor((space - MARGIN * 2 + gap) / (size + gap)))
  const columns = fit(page.width, piece.width)
  const rows = fit(page.height, piece.height)
  const start = (space: number, size: number, count: number) =>
    (space - (count * size + (count - 1) * gap)) / 2
  const left = start(page.width, piece.width, columns)
  const top = start(page.height, piece.height, rows)

  const positions = Array.from({ length: rows * columns }, (_, i) => ({
    x: left + (i % columns) * (piece.width + gap),
    y: top + Math.floor(i / columns) * (piece.height + gap),
  }))
  return { page, piece, positions }
}

/** Two short lines outside each corner of every piece. */
export function cutMarks({ positions, piece }: SheetLayout): Line[] {
  return positions.flatMap(({ x, y }) =>
    [
      { x, y, dx: -1, dy: -1 },
      { x: x + piece.width, y, dx: 1, dy: -1 },
      { x, y: y + piece.height, dx: -1, dy: 1 },
      { x: x + piece.width, y: y + piece.height, dx: 1, dy: 1 },
    ].flatMap((corner) => {
      const near = MARK_OFFSET
      const far = MARK_OFFSET + MARK_LENGTH
      return [
        {
          from: { x: corner.x + corner.dx * near, y: corner.y },
          to: { x: corner.x + corner.dx * far, y: corner.y },
        },
        {
          from: { x: corner.x, y: corner.y + corner.dy * near },
          to: { x: corner.x, y: corner.y + corner.dy * far },
        },
      ]
    }),
  )
}
