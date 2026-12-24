import { useState } from 'react'
import type { Artwork } from '../core/export/artwork'
import { download, fileName } from '../core/export/download'
import { copyPng, createPng } from '../core/export/raster'
import { createSvg } from '../core/export/vector'
import { renderToCanvas } from '../core/render/canvas'
import { notify, notifyError } from '../store/notice'
import { useOutput } from '../store/output'
import { useSetting } from '../store/studio'

/** The piece of paper that comes out of the slot. */
export interface Slip {
  id: number
  url: string
}

const SLIP_SCALE = 0.6

/** Runs the chosen export and feeds a copy of the artwork out of the slot. */
export function usePrinter(artwork: Artwork | null, onSheet: () => void) {
  const { format, scale } = useOutput()
  const caption = useSetting('caption')
  const [slip, setSlip] = useState<Slip | null>(null)
  const [busy, setBusy] = useState(false)

  const print = async () => {
    if (!artwork || busy) return
    if (format === 'sheet') return onSheet()

    setBusy(true)
    const url = renderToCanvas(artwork.scene, artwork.art, { scale: SLIP_SCALE }).toDataURL()
    setSlip((previous) => ({ id: (previous?.id ?? 0) + 1, url }))
    try {
      if (format === 'copy') {
        await copyPng(artwork, Number(scale))
        notify('Copied. Paste it anywhere.')
      } else {
        const blob = await (format === 'png'
          ? createPng(artwork, Number(scale))
          : createSvg(artwork))
        const name = fileName(caption, format)
        download(blob, name)
        notify(`Saved ${name}`)
      }
    } catch (error) {
      setSlip(null)
      notifyError(error, 'The machine jammed. Pull the lever again.')
    } finally {
      setBusy(false)
    }
  }

  return { print, slip, busy }
}
