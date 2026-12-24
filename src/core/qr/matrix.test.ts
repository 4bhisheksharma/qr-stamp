import { describe, expect, it } from 'vitest'
import { createQrMatrix, ModuleRole } from './matrix'

describe('createQrMatrix', () => {
  it('uses larger grids for finer detail', () => {
    const sizes = (['coarse', 'standard', 'fine'] as const).map(
      (detail) => createQrMatrix('hi', detail)?.size,
    )
    expect(sizes).toEqual([29, 41, 53])
  })

  it('grows past the chosen detail when the text needs it', () => {
    expect(createQrMatrix('x'.repeat(200), 'coarse')!.version).toBeGreaterThan(9)
  })

  it('returns null for text that fits in no QR code', () => {
    expect(createQrMatrix('x'.repeat(1273), 'coarse')).not.toBeNull()
    expect(createQrMatrix('x'.repeat(1274), 'coarse')).toBeNull()
  })

  it('places alignment markers where the encoded pattern has them, for every version', () => {
    for (let length = 1; length <= 1273; length += 24) {
      const { alignments, dark, size, version } = createQrMatrix('x'.repeat(length), 'coarse')!
      const count = Math.floor(version / 7) + 2
      expect(alignments).toHaveLength(count * count - 3)
      for (const { row, col } of alignments) {
        const at = (r: number, c: number) => dark[(row + r) * size + col + c]
        expect(at(0, 0)).toBe(1)
        for (const [r, c] of [
          [-1, -1],
          [0, 1],
          [1, 0],
          [1, 1],
        ])
          expect(at(r, c)).toBe(0)
        for (const [r, c] of [
          [-2, -2],
          [0, 2],
          [2, 0],
          [2, 2],
        ])
          expect(at(r, c)).toBe(1)
      }
    }
  })

  it('protects markers, separators and timing lines but leaves data free', () => {
    const { roles, size } = createQrMatrix('hi', 'standard')!
    const role = (row: number, col: number) => roles[row * size + col]
    expect(role(0, 0)).toBe(ModuleRole.Marker)
    expect(role(7, 7)).toBe(ModuleRole.Marker)
    expect(role(size - 8, 0)).toBe(ModuleRole.Marker)
    expect(role(6, 20)).toBe(ModuleRole.Structural)
    expect(role(8, size - 1)).toBe(ModuleRole.Structural)
    expect(role(20, 20)).toBe(ModuleRole.Data)
  })
})
