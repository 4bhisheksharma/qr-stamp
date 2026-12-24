import { useRef } from 'react'

/** A hidden picture chooser. Render `picker` anywhere and call `open` from a button. */
export function usePicturePicker(onFile: (file: File | undefined) => void) {
  const input = useRef<HTMLInputElement>(null)
  const picker = (
    <input
      ref={input}
      type="file"
      accept="image/*"
      hidden
      onChange={(event) => {
        onFile(event.target.files?.[0])
        // Allows the same file to be chosen twice in a row.
        event.target.value = ''
      }}
    />
  )
  return { picker, open: () => input.current?.click() }
}
