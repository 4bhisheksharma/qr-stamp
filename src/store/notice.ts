import { create } from 'zustand'

interface NoticeState {
  message: string
  /** Changes with every notice, so repeating a message still shows it again. */
  id: number
  notify: (message: string) => void
  clear: () => void
}

export const useNotice = create<NoticeState>()((set) => ({
  message: '',
  id: 0,
  notify: (message) => set((state) => ({ message, id: state.id + 1 })),
  clear: () => set({ message: '' }),
}))

export const notify = (message: string) => useNotice.getState().notify(message)
export const notifyError = (error: unknown, fallback: string) =>
  notify(error instanceof Error && error.message ? error.message : fallback)
