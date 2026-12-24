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
  setFormat: (format: OutputFormat) => void
  setScale: (scale: OutputScale) => void
  setSheet: (patch: Partial<SheetSettings>) => void
}

/** What comes out of the machine. Kept apart from the artwork so undo never touches it. */
export const useOutput = create<OutputState>()((set) => ({
  format: 'png',
  scale: '2',
  sheet: DEFAULT_SHEET,
  setFormat: (format) => set({ format }),
  setScale: (scale) => set({ scale }),
  setSheet: (patch) => set((state) => ({ sheet: { ...state.sheet, ...patch } })),
}))
