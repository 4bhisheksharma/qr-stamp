import { describe, expect, it } from 'vitest'
import { CLOSED_TEST, CLOSED_TEST_STAMP } from '../../config/closedTest'
import { DETAILS, FRAMES, INKS, PAPERS, SAMPLES, SHAPES } from '../../config/options'
import { composeFixture } from '../../test/fixtures'
import { countReadable } from './decode'
import { createScanViews } from './variants'

/** Up close, as downloaded, far away and out of focus. */
const VIEWS = 4

function readable(patch: Parameters<typeof composeFixture>[0]) {
  const { scene, art, moduleSize, settings } = composeFixture(patch)
  return countReadable(createScanViews(scene, art.surface, moduleSize), settings.text)
}

const looks = SHAPES.flatMap((shape) =>
  FRAMES.flatMap((frame) =>
    SAMPLES.map((art) => ({ shape: shape.value, frame: frame.value, art: art.value })),
  ),
)

describe('default artwork decodes back to its text', () => {
  it.each(looks)('$shape dots, $frame frame, $art picture', (look) => {
    expect(readable(look)).toBe(VIEWS)
  })

  it.each(INKS.flatMap((ink) => PAPERS.map((paper) => ({ ink: ink.value, paper: paper.value }))))(
    '$ink ink on $paper paper',
    (colors) => expect(readable(colors)).toBe(VIEWS),
  )

  it.each(DETAILS)('$label detail', ({ value }) => expect(readable({ detail: value })).toBe(VIEWS))

  it('the stamp that invites people to the closed test', () => {
    expect(CLOSED_TEST_STAMP.text).toBe(CLOSED_TEST.url)
    expect(readable(CLOSED_TEST_STAMP)).toBe(VIEWS)
  })

  it('still flags dots that are too small to read', () => {
    for (const { value: art } of SAMPLES) {
      const tiny = { art, dotSize: 0.3, minDot: 0.15, spotDots: 0.2 }
      expect(readable(tiny)).toBeLessThan(VIEWS)
    }
  })

  it('handles text beyond plain ASCII', () => {
    expect(readable({ text: 'नमस्ते · café · 🚀' })).toBe(VIEWS)
  })
})
