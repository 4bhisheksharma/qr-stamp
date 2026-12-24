import type { DotShape } from '../../config/settings'
import type { PrintFont } from '../../config/fonts'

export interface Point {
  x: number
  y: number
}

export interface Rect extends Point {
  width: number
  height: number
}

export interface RoundedRect extends Rect {
  radius: number
}

export type DrawOp =
  | { kind: 'art'; box: RoundedRect }
  | { kind: 'fill'; box: RoundedRect; color: string }
  | { kind: 'outline'; box: RoundedRect; color: string; lineWidth: number }
  | { kind: 'dot'; shape: DotShape; center: Point; size: number; color: string }
  /** Paper grain over everything drawn so far, kept faint inside `code` so it still scans. */
  | { kind: 'grain'; code: RoundedRect }
  /** A small filled drawing. Overlapping outlines cut holes in it. */
  | { kind: 'icon'; path: string; at: Point; scale: number; color: string }
  | {
      kind: 'text'
      text: string
      at: Point
      align: 'left' | 'center' | 'right'
      font: PrintFont
      size: number
      color: string
    }

/**
 * A complete description of the artwork in abstract units.
 * The canvas and SVG renderers both draw this, so every export matches the preview.
 */
export interface Scene {
  width: number
  height: number
  paper: { color: string; radius: number; holes: Point[]; holeRadius: number }
  ops: DrawOp[]
}
