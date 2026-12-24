import { describe, expect, it } from 'vitest'
import { DETAILS, FRAMES, INKS, PAPERS, SAMPLES, SHAPES } from '../../config/options'
import { composeFixture } from '../../test/fixtures'
import { countReadable } from './decode'
import { createScanVariants } from './variants'

function readable(patch: Parameters<typeof composeFixture>[0]) {
  const { scene, art, moduleSize, settings } = composeFixture(patch)
  return countReadable(createScanVariants(scene, art.surface, moduleSize), settings.text)
}

const looks = SHAPES.flatMap((shape) =>
  FRAMES.flatMap((frame) =>
    SAMPLES.map((art) => ({ shape: shape.value, frame: frame.value, art: art.value })),
  ),
)

describe('default artwork decodes back to its text', () => {
  it.each(looks)('$shape dots, $frame frame, $art picture', (look) => {
    expect(readable(look)).toBe(3)
  })

  it.each(INKS.flatMap((ink) => PAPERS.map((paper) => ({ ink: ink.value, paper: paper.value }))))(
    '$ink ink on $paper paper',
    (colors) => expect(readable(colors)).toBe(3),
  )

  it.each(DETAILS)('$label detail', ({ value }) => expect(readable({ detail: value })).toBe(3))

  it('handles text beyond plain ASCII', () => {
    expect(readable({ text: 'नमस्ते · café · 🚀' })).toBe(3)
  })
})
