export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Smooth 0 to 1 ramp between two edges. */
export function smoothstep(from: number, to: number, value: number): number {
  const t = clamp((value - from) / (to - from), 0, 1)
  return t * t * (3 - 2 * t)
}
