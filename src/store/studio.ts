import { create } from 'zustand'
import { DEFAULT_SETTINGS, type Settings } from '../config/settings'
import type { Surface } from '../core/canvas'
import { createHistory, record, redo, settle, undo, type History } from './history'
import { randomizeLook } from './randomize'

interface StudioState {
  history: History<Settings>
  /** Pictures loaded this visit. Settings point at them by index, so undo can go back to one. */
  uploads: Surface[]
  /** A one-off change, such as pressing a key. */
  change: (patch: Partial<Settings>) => void
  /** A change that is still in progress, such as turning a dial. Ends with `settle`. */
  adjust: (key: keyof Settings, value: Settings[keyof Settings]) => void
  settle: () => void
  undo: () => void
  redo: () => void
  randomize: () => void
  startOver: () => void
  /** Puts one group of settings back to its defaults. */
  resetSettings: (keys: readonly (keyof Settings)[]) => void
  addUpload: (picture: Surface) => void
}

const NEUTRAL_POSITION = { zoom: 1, panX: 0, panY: 0 } as const

export const useStudio = create<StudioState>()((set) => {
  const edit = (step: (history: History<Settings>) => History<Settings>) =>
    set((state) => ({ history: step(state.history) }))
  const apply = (makePatch: (settings: Settings) => Partial<Settings>, editKey?: string) =>
    edit((history) => {
      const patch = makePatch(history.present)
      const next = { ...history.present, ...patch }
      const unchanged = (Object.keys(patch) as (keyof Settings)[]).every(
        (key) => next[key] === history.present[key],
      )
      return unchanged ? history : record(history, next, editKey)
    })

  return {
    history: createHistory(DEFAULT_SETTINGS),
    uploads: [],
    change: (patch) => apply(() => patch),
    adjust: (key, value) => apply(() => ({ [key]: value }), key),
    settle: () => edit(settle),
    undo: () => edit(undo),
    redo: () => edit(redo),
    randomize: () => apply((settings) => randomizeLook(settings)),
    startOver: () => apply(({ text, uploadIndex }) => ({ ...DEFAULT_SETTINGS, text, uploadIndex })),
    resetSettings: (keys) =>
      apply(() => Object.fromEntries(keys.map((key) => [key, DEFAULT_SETTINGS[key]]))),
    addUpload: (picture) =>
      set((state) => {
        const uploads = [...state.uploads, picture]
        const next: Settings = {
          ...state.history.present,
          ...NEUTRAL_POSITION,
          art: 'upload',
          uploadIndex: uploads.length - 1,
        }
        return { uploads, history: record(state.history, next) }
      }),
  }
})

export const useSettings = () => useStudio((state) => state.history.present)
export const useSetting = <K extends keyof Settings>(key: K): Settings[K] =>
  useStudio((state) => state.history.present[key])
