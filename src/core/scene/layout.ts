import type { FrameId } from '../../config/settings'
import type { Point, Rect } from './types'

export const SCENE_WIDTH = 600
/** Height of the paper for what is printed under the code. */
const HEIGHTS = { text: 740, mark: 650, none: SCENE_WIDTH } as const

/** What is printed under the code: a caption or price, only the watermark, or nothing. */
export type Footer = keyof typeof HEIGHTS

/** Clear space a scanner needs around the code, in modules, per the QR specification. */
export const QUIET_MODULES = 4

export interface FrameStyle {
  /** Distance from the paper edge to the inner side of the border line. */
  edge: number
  border: { inset: number; lineWidth: number; radius: number } | null
  paperRadius: number
  perforated: boolean
  hasFooter: boolean
  /** Distance from the paper's left and bottom edges to the watermark. */
  markInset: number
}

export const FRAME_STYLES: Record<FrameId, FrameStyle> = {
  stamp: {
    edge: 30,
    border: { inset: 28, lineWidth: 1.5, radius: 3 },
    paperRadius: 0,
    perforated: true,
    hasFooter: true,
    markInset: 38,
  },
  card: {
    edge: 6,
    border: { inset: 1.5, lineWidth: 3, radius: 34.5 },
    paperRadius: 36,
    perforated: false,
    hasFooter: true,
    markInset: 24,
  },
  bare: {
    edge: 0,
    border: null,
    paperRadius: 0,
    perforated: false,
    hasFooter: false,
    markInset: 0,
  },
}

export interface SceneLayout {
  width: number
  height: number
  module: number
  code: Rect
}

/** Sizes the code so that exactly four modules of clear paper always surround it. */
export function layoutScene(frame: FrameId, modules: number, footer: Footer): SceneLayout {
  const { edge, hasFooter } = FRAME_STYLES[frame]
  const module = (SCENE_WIDTH - edge * 2) / (modules + QUIET_MODULES * 2)
  const inset = edge + module * QUIET_MODULES
  const side = module * modules
  return {
    width: SCENE_WIDTH,
    height: HEIGHTS[hasFooter ? footer : 'none'],
    module,
    code: { x: inset, y: inset, width: side, height: side },
  }
}

/** Evenly spaced perforation holes around the edge of the paper. */
export function perforate(width: number, height: number, radius: number): Point[] {
  const spacing = radius * 2.75
  const across = Math.max(4, Math.round(width / spacing))
  const down = Math.max(4, Math.round(height / spacing))
  const holes: Point[] = []
  for (let i = 0; i <= across; i++) {
    const x = (i * width) / across
    holes.push({ x, y: 0 }, { x, y: height })
  }
  for (let i = 1; i < down; i++) {
    const y = (i * height) / down
    holes.push({ x: 0, y }, { x: width, y })
  }
  return holes
}
