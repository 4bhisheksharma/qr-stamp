import type { DotShape } from '../../config/settings'

/** Diamonds and sparks are drawn wider so that every shape covers about the same area. */
const REACH: Record<DotShape, number> = { circle: 1, square: 0.9, diamond: 1.25, spark: 1.6 }

const SQUARE_ROUNDING = 0.3

/** How far a spark's sides bow towards its centre: 0 is needle thin, 0.5 is a diamond. */
const SPARK_WAIST = 0.25

/** The outline of a dot, ready for either renderer. */
export function dotOutline(shape: DotShape, size: number) {
  const reach = (size / 2) * REACH[shape]
  return { reach, cornerRadius: reach * SQUARE_ROUNDING, waist: reach * SPARK_WAIST }
}
