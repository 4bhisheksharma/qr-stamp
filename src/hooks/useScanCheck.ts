import { useEffect, useRef, useState } from 'react'
import type { Artwork } from '../core/export/artwork'
import { createScanClient, type ScanClient, type ScanScore } from '../core/scan/client'
import { createScanVariants } from '../core/scan/variants'
import type { ArtworkResult } from './useArtwork'

export type ScanStatus = 'checking' | 'locked' | 'weak' | 'lost' | 'empty' | 'too-long'

const SETTLE_MS = 220

/** Decodes the artwork in the background once edits pause. */
export function useScanCheck(result: ArtworkResult): ScanStatus {
  const client = useRef<ScanClient | null>(null)
  const pending = useRef<Artwork | null>(null)
  const [checked, setChecked] = useState<{ artwork: Artwork; score: ScanScore } | null>(null)

  useEffect(() => {
    const created = createScanClient((score) => {
      if (pending.current) setChecked({ artwork: pending.current, score })
    })
    client.current = created
    return () => created.dispose()
  }, [])

  useEffect(() => {
    client.current?.cancel()
    if (result.state !== 'ready') return
    const { artwork, text } = result
    const timer = setTimeout(() => {
      pending.current = artwork
      const images = createScanVariants(artwork.scene, artwork.art, artwork.moduleSize)
      client.current?.check(images, text)
    }, SETTLE_MS)
    return () => clearTimeout(timer)
  }, [result])

  if (result.state !== 'ready') return result.state
  if (checked?.artwork !== result.artwork) return 'checking'
  const { readable, total } = checked.score
  if (readable === total) return 'locked'
  return readable > 0 ? 'weak' : 'lost'
}
