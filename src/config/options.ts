/**
 * Single source for every choice and range in the app.
 * The setting types are derived from these lists, and the panels render them directly.
 */
export interface Option<T extends string> {
  readonly value: T
  readonly label: string
}

export const DETAILS = [
  { value: 'coarse', label: 'Coarse' },
  { value: 'standard', label: 'Standard' },
  { value: 'fine', label: 'Fine' },
] as const satisfies readonly Option<string>[]

export const SAMPLES = [
  { value: 'lava', label: 'Lava' },
  { value: 'disco', label: 'Disco' },
  { value: 'orbit', label: 'Orbit' },
] as const satisfies readonly Option<string>[]

export const SHAPES = [
  { value: 'circle', label: 'Round' },
  { value: 'square', label: 'Square' },
  { value: 'diamond', label: 'Diamond' },
  { value: 'spark', label: 'Spark' },
] as const satisfies readonly Option<string>[]

export const FRAMES = [
  { value: 'stamp', label: 'Stamp' },
  { value: 'card', label: 'Card' },
  { value: 'bare', label: 'Code only' },
] as const satisfies readonly Option<string>[]

export const INKS = [
  { value: '#1b1a1f', label: 'Soot' },
  { value: '#1c2f7a', label: 'Navy' },
  { value: '#7d1128', label: 'Oxblood' },
  { value: '#12492f', label: 'Forest' },
  { value: '#4b1d5c', label: 'Plum' },
] as const satisfies readonly Option<string>[]

export const PAPERS = [
  { value: '#ffffff', label: 'White' },
  { value: '#fff3cf', label: 'Vanilla' },
  { value: '#ffe1e6', label: 'Rose' },
  { value: '#dcf0f5', label: 'Ice' },
  { value: '#e7f5cf', label: 'Lime' },
] as const satisfies readonly Option<string>[]

export const FORMATS = [
  { value: 'png', label: 'PNG' },
  { value: 'svg', label: 'SVG' },
  { value: 'copy', label: 'Copy' },
  { value: 'sheet', label: 'Sheet' },
] as const satisfies readonly Option<string>[]

export const SCALES = [
  { value: '1', label: '1x' },
  { value: '2', label: '2x' },
  { value: '4', label: '4x' },
] as const satisfies readonly Option<string>[]

export const PAGE_SIZES = [
  { value: 'a4', label: 'A4' },
  { value: 'letter', label: 'US Letter' },
] as const satisfies readonly Option<string>[]

export const SHEET_LAYOUTS = [
  { value: 'full', label: 'Full sheet' },
  { value: 'single', label: 'One only' },
] as const satisfies readonly Option<string>[]

/** Printed width of one piece, in millimetres. */
export const STAMP_WIDTHS = [
  { value: '25', label: '2.5 cm' },
  { value: '35', label: '3.5 cm' },
  { value: '50', label: '5 cm' },
  { value: '70', label: '7 cm' },
] as const satisfies readonly Option<string>[]

export interface Range {
  readonly label: string
  readonly min: number
  readonly max: number
  readonly step: number
  readonly format: (value: number) => string
}

const percent = (value: number) => `${Math.round(value * 100)}%`
const signed = (value: number) => {
  const rounded = Math.round(value * 100)
  return rounded > 0 ? `+${rounded}` : String(rounded)
}

export const RANGES = {
  zoom: { label: 'Zoom', min: 1, max: 3, step: 0.02, format: (v) => `${v.toFixed(1)}x` },
  panX: { label: 'Left / right', min: -1, max: 1, step: 0.02, format: signed },
  panY: { label: 'Up / down', min: -1, max: 1, step: 0.02, format: signed },
  brightness: { label: 'Bright', min: 0.5, max: 1.6, step: 0.01, format: percent },
  contrast: { label: 'Contrast', min: 0.5, max: 2, step: 0.01, format: percent },
  saturation: { label: 'Colour', min: 0, max: 2, step: 0.01, format: percent },
  dotSize: { label: 'Dot size', min: 0.3, max: 1, step: 0.01, format: percent },
  minDot: { label: 'Scan safety', min: 0.15, max: 0.85, step: 0.01, format: percent },
  spotWidth: { label: 'Width', min: 0.2, max: 1, step: 0.01, format: percent },
  spotHeight: { label: 'Height', min: 0.2, max: 1, step: 0.01, format: percent },
  spotDots: { label: 'Dots inside', min: 0.2, max: 1, step: 0.01, format: percent },
  perforation: { label: 'Perforation', min: 5, max: 14, step: 1, format: (v) => String(v) },
} as const satisfies Record<string, Range>

export const TEXT_LIMITS = { caption: 28, price: 6 } as const

export const RANDOM_CAPTIONS = [
  'scan for a surprise',
  'point camera here',
  'worth the postage',
  'handle with thumbs',
  'press to play',
  'exact change only',
  'this way in',
] as const

export const RANDOM_PRICES = ['5c', '10c', '25c', '1.00', '$2', '£1', '€3'] as const
