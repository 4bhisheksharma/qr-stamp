import { describe, expect, it } from 'vitest'
import { FRAMES } from '../../config/options'
import { DEFAULT_SETTINGS } from '../../config/settings'
import { composeFixture } from '../../test/fixtures'
import { dotScale } from './dots'
import { FRAME_STYLES, layoutScene, QUIET_MODULES } from './layout'

describe('layoutScene', () => {
  it.each(FRAMES)('keeps four clear modules inside the $label frame at every size', ({ value }) => {
    for (let version = 1; version <= 40; version++) {
      const modules = version * 4 + 17
      const { code, module, width } = layoutScene(value, modules, 'text')
      const clear = (code.x - FRAME_STYLES[value].edge) / module
      expect(clear).toBeCloseTo(4)
      expect(code.x * 2 + code.width).toBeCloseTo(width)
    }
  })

  it('drops the footer when there is nothing to print in it', () => {
    expect(composeFixture({ caption: ' ', price: '', watermark: false }).scene.height).toBe(600)
    expect(composeFixture({ caption: 'hello', price: '' }).scene.height).toBe(740)
  })
})

describe('watermark', () => {
  const frames = FRAMES.filter(({ value }) => value !== 'bare')
  const looks = frames.flatMap(({ value: frame }) =>
    ['', 'Dare you to scan'].flatMap((caption) =>
      (['coarse', 'standard', 'fine'] as const).map((detail) => ({ frame, caption, detail })),
    ),
  )
  const findIcon = (patch: Parameters<typeof composeFixture>[0]) =>
    composeFixture(patch).scene.ops.find((op) => op.kind === 'icon')

  it.each(looks)('stays out of the clear space: $frame, "$caption", $detail', (look) => {
    const { scene, matrix } = composeFixture(look)
    const code = scene.ops.find((op) => op.kind === 'art')!.box
    const clear = code.y + code.height + (code.height / matrix.size) * QUIET_MODULES
    const icon = scene.ops.find((op) => op.kind === 'icon')!
    expect(icon.at.y).toBeGreaterThanOrEqual(clear)
    expect(icon.at.y + icon.scale * 24).toBeLessThan(scene.height)
  })

  it('can be switched off, and never marks a bare code', () => {
    expect(findIcon({ watermark: false })).toBeUndefined()
    expect(findIcon({ frame: 'bare' })).toBeUndefined()
  })
})

describe('dotScale', () => {
  const center = { u: 0.5, v: 0.5 }

  it('shrinks a dot where the picture already matches it', () => {
    const off = { ...DEFAULT_SETTINGS, spotlight: false, minDot: 0.15 }
    const matching = dotScale({ dark: true, luminance: 0, ...center }, off)
    const clashing = dotScale({ dark: true, luminance: 1, ...center }, off)
    expect(matching).toBeLessThan(clashing)
    expect(clashing).toBeCloseTo(off.dotSize)
  })

  it('never goes below scan safety or above a full module', () => {
    const low = { ...DEFAULT_SETTINGS, dotSize: 0.3, minDot: 0.45, spotDots: 0.2 }
    expect(dotScale({ dark: true, luminance: 0, ...center }, low)).toBe(0.45)
    const high = { ...DEFAULT_SETTINGS, spotlight: false, dotSize: 1 }
    expect(dotScale({ dark: true, luminance: 4, ...center }, high)).toBeLessThanOrEqual(1)
  })

  it('only dims dots inside the spotlight', () => {
    const lit = { ...DEFAULT_SETTINGS, minDot: 0.15 }
    const inside = dotScale({ dark: true, luminance: 1, ...center }, lit)
    const outside = dotScale({ dark: true, luminance: 1, u: 0.05, v: 0.05 }, lit)
    expect(inside).toBeCloseTo(lit.dotSize * lit.spotDots)
    expect(outside).toBeCloseTo(lit.dotSize)
  })
})
