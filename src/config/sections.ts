import type { Settings } from './settings'

interface SectionInfo {
  readonly id: string
  readonly label: string
  /** Settings that this section's reset button puts back to their defaults. */
  readonly settings: readonly (keyof Settings)[]
}

/** The groups of controls. On small screens only the active one shows, chosen by tab. */
export const SECTIONS = [
  { id: 'link', label: 'Link', settings: ['text', 'detail'] },
  {
    id: 'picture',
    label: 'Picture',
    settings: ['art', 'zoom', 'panX', 'panY', 'brightness', 'contrast', 'saturation'],
  },
  {
    id: 'dots',
    label: 'Dots',
    settings: ['shape', 'ink', 'dotSize', 'minDot', 'spotlight', 'spotSize', 'spotDots'],
  },
  {
    id: 'frame',
    label: 'Frame',
    settings: ['frame', 'paper', 'perforation', 'caption', 'price', 'watermark'],
  },
  { id: 'print', label: 'Print', settings: [] },
] as const satisfies readonly SectionInfo[]

export type SectionId = (typeof SECTIONS)[number]['id']

export const sectionInfo = (id: SectionId): SectionInfo & { id: SectionId } =>
  SECTIONS.find((section) => section.id === id)!
