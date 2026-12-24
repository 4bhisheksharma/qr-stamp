import { BRAND } from '../../config/brand'
import { PRINT_FONTS } from '../../config/fonts'
import type { FrameStyle } from './layout'
import type { DrawOp } from './types'

/** A tiny smiling stamp in a 24 by 24 box. The face is cut out, so the paper shows through. */
const NOTCH = 'a1.25 1.25 0 0 0 '
const SMILING_STAMP = [
  `M2 2h3.125${NOTCH}2.5 0h3.125${NOTCH}2.5 0h3.125${NOTCH}2.5 0h3.125`,
  `v3.125${NOTCH}0 2.5v3.125${NOTCH}0 2.5v3.125${NOTCH}0 2.5v3.125`,
  `h-3.125${NOTCH}-2.5 0h-3.125${NOTCH}-2.5 0h-3.125${NOTCH}-2.5 0h-3.125`,
  `v-3.125${NOTCH}0-2.5v-3.125${NOTCH}0-2.5v-3.125${NOTCH}0-2.5Z`,
  'M6.4 9.8a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0Z',
  'M14 9.8a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0Z',
  'M7.4 13.4a4.6 4.6 0 0 0 9.2 0Z',
].join('')

const ICON_BOX = 24
const ICON_SIZE = 30
const TEXT_SIZE = 14

/** The maker's mark, in the bottom left corner of the paper. */
export function watermarkOps(
  height: number,
  { markInset }: Pick<FrameStyle, 'markInset'>,
  color: string,
): DrawOp[] {
  const top = height - markInset - ICON_SIZE
  return [
    {
      kind: 'icon',
      path: SMILING_STAMP,
      at: { x: markInset, y: top },
      scale: ICON_SIZE / ICON_BOX,
      color,
    },
    {
      kind: 'text',
      text: BRAND.name,
      at: { x: markInset + ICON_SIZE + 5, y: top + ICON_SIZE / 2 + TEXT_SIZE * 0.36 },
      align: 'left',
      font: PRINT_FONTS.price,
      size: TEXT_SIZE,
      color,
    },
  ]
}
