import { useEffect, useState } from 'react'

const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false

/** Copying from Office or a web page puts a picture beside the text. A text field wants the text. */
const isTextPaste = ({ target, clipboardData }: ClipboardEvent) =>
  (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) &&
  !!clipboardData?.types.includes('text/plain')

/** Accepts a picture dropped or pasted anywhere on the page. Returns whether one is hovering. */
export function useImageDrop(onFile: (file: File | undefined) => void): boolean {
  const [hovering, setHovering] = useState(false)

  useEffect(() => {
    // Browsers also list a file when a picture on this very page is dragged.
    let fromPage = false
    const start = () => void (fromPage = true)
    const end = () => void (fromPage = false)
    const over = (event: DragEvent) => {
      if (fromPage || !hasFiles(event)) return
      event.preventDefault()
      setHovering(true)
    }
    const leave = (event: DragEvent) => {
      // A null target means the pointer left the window, not just one element.
      if (!event.relatedTarget) setHovering(false)
    }
    const drop = (event: DragEvent) => {
      if (fromPage || !hasFiles(event)) return
      event.preventDefault()
      setHovering(false)
      onFile(event.dataTransfer?.files[0])
    }
    const paste = (event: ClipboardEvent) => {
      if (isTextPaste(event)) return
      const files = Array.from(event.clipboardData?.files ?? [])
      const picture = files.find((file) => file.type.startsWith('image/'))
      if (!picture) return
      event.preventDefault()
      onFile(picture)
    }

    window.addEventListener('dragstart', start)
    window.addEventListener('dragend', end)
    window.addEventListener('dragover', over)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', drop)
    window.addEventListener('paste', paste)
    return () => {
      window.removeEventListener('dragstart', start)
      window.removeEventListener('dragend', end)
      window.removeEventListener('dragover', over)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', drop)
      window.removeEventListener('paste', paste)
    }
  }, [onFile])

  return hovering
}
