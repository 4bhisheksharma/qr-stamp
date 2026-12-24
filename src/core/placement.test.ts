import { describe, expect, it } from 'vitest'
import { placeBeside } from './placement'

const card = { width: 300, height: 180 }
const desktop = { width: 1440, height: 900 }
const phone = { width: 390, height: 664 }

describe('placeBeside', () => {
  it('sits to the right of a left panel, and to the left of a right panel', () => {
    const panel = { x: 0, y: 60, width: 296, height: 200 }
    expect(placeBeside(panel, card, desktop, 12)).toEqual({ x: 308, y: 70 })
    expect(placeBeside({ ...panel, x: 1144 }, card, desktop, 12).x).toBe(832)
  })

  it('goes above a panel that fills the width of a phone', () => {
    const spot = placeBeside({ x: 0, y: 420, width: 390, height: 210 }, card, phone, 12)
    expect(spot).toEqual({ x: 45, y: 228 })
  })

  it('covers only the edge of a target with no free side', () => {
    const stage = { x: 296, y: 56, width: 848, height: 700 }
    expect(placeBeside(stage, card, desktop, 12).x).toBe(1440 - 300 - 12)
  })

  it('stays inside the window when nothing fits', () => {
    const { x, y } = placeBeside({ x: 0, y: 0, width: 390, height: 664 }, card, phone, 12)
    expect(x).toBeGreaterThanOrEqual(12)
    expect(y + card.height).toBeLessThanOrEqual(664 - 12)
  })
})
