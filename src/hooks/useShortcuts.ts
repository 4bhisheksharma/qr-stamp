import { useEffect } from 'react'
import { useStudio } from '../store/studio'

/** Undo and redo from the keyboard, except in text fields, which have their own. */
export function useShortcuts(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return
      if (event.target instanceof HTMLInputElement && event.target.type === 'text') return
      if (event.target instanceof HTMLTextAreaElement) return
      if (document.querySelector('dialog[open]')) return

      const key = event.key.toLowerCase()
      const { undo, redo } = useStudio.getState()
      if (key === 'z' && !event.shiftKey) undo()
      else if (key === 'y' || (key === 'z' && event.shiftKey)) redo()
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
