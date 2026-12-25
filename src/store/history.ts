export interface History<T> {
  past: T[]
  present: T
  future: T[]
  /** Set while a control is being held, so that one drag becomes one undo step. */
  openEdit: string | null
}

const MAX_STEPS = 80

const isSame = <T extends object>(a: T, b: T) =>
  (Object.keys(a) as (keyof T)[]).every((key) => a[key] === b[key])

export const createHistory = <T>(present: T): History<T> => ({
  past: [],
  present,
  future: [],
  openEdit: null,
})

/**
 * Records a new state. Edits that share an `editKey` merge into one step until `settle` is called.
 */
export function record<T extends object>(
  history: History<T>,
  next: T,
  editKey: string | null = null,
): History<T> {
  if (editKey !== null && history.openEdit === editKey) return { ...history, present: next }
  const { past, present } = settle(history)
  return {
    past: [...past, present].slice(-MAX_STEPS),
    present: next,
    future: [],
    openEdit: editKey,
  }
}

/**
 * Rewrites every step, for when something the steps refer to no longer exists. Steps that end up
 * the same as their neighbour are dropped, so undo and redo always change something.
 */
export function mapHistory<T extends object>(
  history: History<T>,
  change: (step: T) => T,
): History<T> {
  const past = history.past.map(change)
  const present = change(history.present)
  const future = history.future.map(change)
  return {
    ...history,
    past: past.filter((step, i) => !isSame(step, past[i + 1] ?? present)),
    present,
    future: future.filter((step, i) => !isSame(step, future[i - 1] ?? present)),
  }
}

/** Ends the current edit. One that finished where it began leaves no undo step behind. */
export function settle<T extends object>(history: History<T>): History<T> {
  if (history.openEdit === null) return history
  const before = history.past.at(-1)
  const past = before && isSame(before, history.present) ? history.past.slice(0, -1) : history.past
  return { ...history, past, openEdit: null }
}

export function undo<T extends object>(history: History<T>): History<T> {
  const { past, present, future } = settle(history)
  const previous = past.at(-1)
  if (previous === undefined) return settle(history)
  return {
    past: past.slice(0, -1),
    present: previous,
    future: [present, ...future],
    openEdit: null,
  }
}

export function redo<T>(history: History<T>): History<T> {
  const [next, ...future] = history.future
  if (next === undefined) return history
  return { past: [...history.past, history.present], present: next, future, openEdit: null }
}
