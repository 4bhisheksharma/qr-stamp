import { useEffect, useState } from 'react'
import { loadPrintFonts } from '../core/export/fonts'

/** Printed text is measured while the scene is built, so it is rebuilt once the fonts arrive. */
export function usePrintFonts(): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let active = true
    void loadPrintFonts().then(() => {
      if (active) setReady(true)
    })
    return () => {
      active = false
    }
  }, [])
  return ready
}
