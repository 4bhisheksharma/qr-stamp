import type { Settings } from '../../config/settings'
import { clamp, smoothstep } from '../math'

export type DotSettings = Pick<
  Settings,
  'dotSize' | 'minDot' | 'spotlight' | 'spotWidth' | 'spotHeight' | 'spotDots'
>

/** How much a dot shrinks when the picture is already exactly the right brightness. */
const MAX_BLEND = 0.5

interface DotContext {
  dark: boolean
  /** Picture brightness under the dot, 0 to 1. */
  luminance: number
  /** Dot centre as a fraction of the code's width and height. */
  u: number
  v: number
}

/** Dot width as a fraction of one module, never below the scan safety setting. */
export function dotScale({ dark, luminance, u, v }: DotContext, settings: DotSettings): number {
  const agreement = dark ? 1 - luminance : luminance
  let scale = settings.dotSize * (1 - MAX_BLEND * clamp(agreement, 0, 1))

  if (settings.spotlight) {
    const distance = Math.hypot(
      (u - 0.5) / (settings.spotWidth / 2),
      (v - 0.5) / (settings.spotHeight / 2),
    )
    const inside = 1 - smoothstep(0.7, 1, distance)
    scale *= 1 - (1 - settings.spotDots) * inside
  }
  return clamp(scale, settings.minDot, 1)
}
