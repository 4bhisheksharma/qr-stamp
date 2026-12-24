export interface History<T> {
  past: T[]
  present: T
  future: T[]
  /** Set while a control is being held, so that one drag becomes one undo step. */
  openEdit: string | null
}

const MAX_STEPS = 80

export const createHistory = <T>(present: T): History<T> => ({
  past: [],
  present,
  future: [],
  openEdit: null,
})

/**
 * Records a new state. Edits that share an `editKey` merge into one step until `settle` is called.
 */
export function record<T>(history: History<T>, next: T, editKey: string | null = null): History<T> {
  if (editKey !== null && history.openEdit === editKey) return { ...history, present: next }
  return {
    past: [...history.past, history.present].slice(-MAX_STEPS),
    present: next,
    future: [],
    openEdit: editKey,
  }
}

/** Rewrites every step, for when something the steps refer to no longer exists. */
export const mapHistory = <T>(history: History<T>, change: (step: T) => T): History<T> => ({
  ...history,
  past: history.past.map(change),
  present: change(history.present),
  future: history.future.map(change),
})

export const settle = <T>(history: History<T>): History<T> =>
  history.openEdit === null ? history : { ...history, openEdit: null }

export function undo<T>(history: History<T>): History<T> {
  const previous = history.past.at(-1)
  if (previous === undefined) return history
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
    openEdit: null,
  }
}

export function redo<T>(history: History<T>): History<T> {
  const [next, ...future] = history.future
  if (next === undefined) return history
  return { past: [...history.past, history.present], present: next, future, openEdit: null }
}
