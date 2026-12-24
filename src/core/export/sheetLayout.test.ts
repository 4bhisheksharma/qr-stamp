import { describe, expect, it } from 'vitest'
import { PAGE_SIZES, STAMP_WIDTHS } from '../../config/options'
import { DEFAULT_SHEET } from '../../config/settings'
import { cutMarks, layoutSheet } from './sheetLayout'

const scene = { width: 600, height: 740 }
const cases = PAGE_SIZES.flatMap((page) =>
  STAMP_WIDTHS.flatMap((width) =>
    [true, false].map((marks) => ({ page: page.value, width: width.value, cutMarks: marks })),
  ),
)

describe('layoutSheet', () => {
  it.each(cases)('fits pieces and marks on $page at $width mm, marks: $cutMarks', (options) => {
    const layout = layoutSheet({ ...DEFAULT_SHEET, ...options }, scene)
    const { page, piece, positions } = layout
    expect(positions.length).toBeGreaterThan(1)
    for (const { x, y } of positions) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x + piece.width).toBeLessThanOrEqual(page.width)
      expect(y + piece.height).toBeLessThanOrEqual(page.height)
    }
    for (const { from, to } of cutMarks(layout)) {
      for (const point of [from, to]) {
        expect(point.x).toBeGreaterThan(0)
        expect(point.x).toBeLessThan(page.width)
        expect(point.y).toBeGreaterThan(0)
        expect(point.y).toBeLessThan(page.height)
      }
    }
  })

  it('makes the page the size of the piece when printing only one', () => {
    const layout = layoutSheet({ ...DEFAULT_SHEET, layout: 'single', width: '50' }, scene)
    expect(layout.page).toEqual({ width: 50, height: (50 * 740) / 600 })
    expect(layout.positions).toEqual([{ x: 0, y: 0 }])
  })
})
