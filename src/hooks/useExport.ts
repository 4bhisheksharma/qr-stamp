import { useState } from 'react'
import type { Artwork } from '../core/export/artwork'
import { download, fileName } from '../core/export/download'
import { copyPng, createPng } from '../core/export/raster'
import { createSvg } from '../core/export/vector'
import { notify, notifyError } from '../store/notice'
import { useOutput } from '../store/output'
import { useSetting } from '../store/studio'

/** Saves or copies the artwork in the chosen format. Printing opens its own dialog. */
export function useExport(artwork: Artwork | null, onPrint: () => void) {
  const { format, scale } = useOutput()
  const caption = useSetting('caption')
  const [busy, setBusy] = useState(false)

  const run = async () => {
    if (!artwork || busy) return
    if (format === 'sheet') return onPrint()

    setBusy(true)
    try {
      if (format === 'copy') {
        await copyPng(artwork, Number(scale))
        notify('Copied to clipboard')
      } else {
        const blob = await (format === 'png'
          ? createPng(artwork, Number(scale))
          : createSvg(artwork))
        const name = fileName(caption, format)
        download(blob, name)
        notify(`Saved ${name}`)
      }
    } catch (error) {
      notifyError(error, 'That did not work. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return { run, busy }
}
