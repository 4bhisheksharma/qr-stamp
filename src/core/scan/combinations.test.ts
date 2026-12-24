import { expect, it } from 'vitest'
import { INKS, PAPERS, SAMPLES, SHAPES } from '../../config/options'
import { composeFixture } from '../../test/fixtures'
import { countReadable } from './decode'
import { createScanVariants } from './variants'

// "Surprise me" can land on any of these, so every one has to scan.
it.each(SAMPLES)('every shape, ink and paper scans over $label', { timeout: 30_000 }, (sample) => {
  const unreadable: string[] = []
  for (const shape of SHAPES) {
    for (const ink of INKS) {
      for (const paper of PAPERS) {
        const { scene, art, moduleSize, settings } = composeFixture({
          art: sample.value,
          shape: shape.value,
          ink: ink.value,
          paper: paper.value,
        })
        const views = createScanVariants(scene, art.surface, moduleSize)
        if (countReadable(views, settings.text) < views.length) {
          unreadable.push(`${shape.label}, ${ink.label} on ${paper.label}`)
        }
      }
    }
  }
  expect(unreadable).toEqual([])
})
