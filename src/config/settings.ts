import { AUTHOR } from './brand'
import type {
  DETAILS,
  FORMATS,
  FRAMES,
  INKS,
  PAGE_SIZES,
  PAPERS,
  RANGES,
  SAMPLES,
  SCALES,
  SHAPES,
  SHEET_LAYOUTS,
  STAMP_WIDTHS,
} from './options'

type ValueOf<T extends readonly { value: unknown }[]> = T[number]['value']

export type Detail = ValueOf<typeof DETAILS>
export type SampleId = ValueOf<typeof SAMPLES>
export type UploadId = `upload-${string}`
export type ArtId = SampleId | UploadId

export const isUploadId = (art: ArtId): art is UploadId => art.startsWith('upload-')

export type DotShape = ValueOf<typeof SHAPES>
export type FrameId = ValueOf<typeof FRAMES>
export type InkColor = ValueOf<typeof INKS>
export type PaperColor = ValueOf<typeof PAPERS>
export type OutputFormat = ValueOf<typeof FORMATS>
export type OutputScale = ValueOf<typeof SCALES>
export type PageSize = ValueOf<typeof PAGE_SIZES>
export type SheetLayoutId = ValueOf<typeof SHEET_LAYOUTS>
export type StampWidth = ValueOf<typeof STAMP_WIDTHS>

/** Settings that are driven by a dial. */
export type NumericKey = keyof typeof RANGES

/** Everything that affects the drawing. This is what undo and redo step through. */
export interface Settings extends Record<NumericKey, number> {
  text: string
  detail: Detail
  art: ArtId
  shape: DotShape
  ink: InkColor
  spotlight: boolean
  frame: FrameId
  paper: PaperColor
  caption: string
  price: string
  /** The small maker's mark in the corner of the paper. */
  watermark: boolean
}

export interface SheetSettings {
  layout: SheetLayoutId
  page: PageSize
  width: StampWidth
  cutMarks: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  text: AUTHOR.url,
  detail: 'standard',
  art: 'dunes',
  zoom: 1,
  panX: 0,
  panY: 0,
  brightness: 1,
  contrast: 1.1,
  saturation: 1.1,
  shape: 'circle',
  ink: '#1b1a1f',
  dotSize: 0.82,
  minDot: 0.46,
  spotlight: true,
  spotSize: 0.6,
  spotDots: 0.7,
  frame: 'stamp',
  paper: '#ffffff',
  caption: 'Dare you to scan',
  price: '',
  watermark: true,
  perforation: 9,
}

export const DEFAULT_SHEET: SheetSettings = {
  layout: 'full',
  page: 'a4',
  width: '35',
  cutMarks: true,
}
