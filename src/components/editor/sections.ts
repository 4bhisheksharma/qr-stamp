/** The groups of controls. On small screens only the active one shows, chosen by tab. */
export const SECTIONS = [
  { id: 'link', label: 'Link' },
  { id: 'picture', label: 'Picture' },
  { id: 'dots', label: 'Dots' },
  { id: 'frame', label: 'Frame' },
  { id: 'export', label: 'Export' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']
