import { create } from 'zustand'
import { DEFAULT_SETTINGS, isUploadId, type Settings, type UploadId } from '../config/settings'
import type { Surface } from '../core/canvas'
import { createHistory, mapHistory, record, redo, settle, undo, type History } from './history'
import { randomizeLook } from './randomize'
import { MAX_PICTURES } from './savedPictures'

export interface Upload {
  id: UploadId
  picture: Surface
}

interface StudioState {
  history: History<Settings>
  /** The person's own pictures, oldest first. Settings point at them by id. */
  uploads: Upload[]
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
  /** Adds a picture and switches to it. The oldest one makes way when there are too many. */
  addUpload: (upload: Upload) => void
  removeUpload: (id: UploadId) => void
  /** Puts back pictures from an earlier visit without changing the design. */
  restoreUploads: (uploads: Upload[]) => void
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
    startOver: () => apply(({ text }) => ({ ...DEFAULT_SETTINGS, text })),
    resetSettings: (keys) =>
      apply(() => Object.fromEntries(keys.map((key) => [key, DEFAULT_SETTINGS[key]]))),
    addUpload: (upload) =>
      set(({ uploads, history }) => {
        const next: Settings = { ...history.present, ...NEUTRAL_POSITION, art: upload.id }
        return keepUploads(record(history, next), [...uploads, upload].slice(-MAX_PICTURES))
      }),
    removeUpload: (id) =>
      set(({ uploads, history }) =>
        keepUploads(
          history,
          uploads.filter((upload) => upload.id !== id),
        ),
      ),
    restoreUploads: (saved) =>
      set(({ uploads }) => ({ uploads: [...saved, ...uploads].slice(-MAX_PICTURES) })),
  }
})

/** Steps that used a picture which is now gone fall back to the default one. */
function keepUploads(history: History<Settings>, uploads: Upload[]) {
  const kept = new Set(uploads.map(({ id }) => id))
  const repair = (step: Settings): Settings =>
    isUploadId(step.art) && !kept.has(step.art) ? { ...step, art: DEFAULT_SETTINGS.art } : step
  return { uploads, history: mapHistory(history, repair) }
}

export const useSettings = () => useStudio((state) => state.history.present)
export const useSetting = <K extends keyof Settings>(key: K): Settings[K] =>
  useStudio((state) => state.history.present[key])
