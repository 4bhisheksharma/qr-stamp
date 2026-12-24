import { create } from 'zustand'
import {
  DEFAULT_SHEET,
  type OutputFormat,
  type OutputScale,
  type SheetSettings,
} from '../config/settings'

interface OutputState {
  format: OutputFormat
  scale: OutputScale
  sheet: SheetSettings
  sound: boolean
  setFormat: (format: OutputFormat) => void
  setScale: (scale: OutputScale) => void
  setSheet: (patch: Partial<SheetSettings>) => void
  toggleSound: () => void
}

/** How the artwork is exported. Kept apart from the artwork so undo never touches it. */
export const useOutput = create<OutputState>()((set) => ({
  format: 'png',
  scale: '2',
  sheet: DEFAULT_SHEET,
  sound: true,
  setFormat: (format) => set({ format }),
  setScale: (scale) => set({ scale }),
  toggleSound: () => set((state) => ({ sound: !state.sound })),
  setSheet: (patch) => set((state) => ({ sheet: { ...state.sheet, ...patch } })),
}))
