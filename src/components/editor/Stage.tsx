import { useEffect, useRef } from 'react'
import { getPainter } from '../../core/canvas'
import type { Artwork } from '../../core/export/artwork'
import { renderToCanvas } from '../../core/render/canvas'
import type { ArtworkResult } from '../../hooks/useArtwork'
import type { ScanStatus } from '../../hooks/useScanCheck'
import { ScanBadge } from './ScanBadge'
import styles from './Stage.module.css'

const PREVIEW_SCALE = 2
const BACKDROP_SIZE = 32

interface StageProps {
  result: ArtworkResult
  status: ScanStatus
  /** True while a file is being dragged over the page. */
  dropping: boolean
}

export function Stage({ result, status, dropping }: StageProps) {
  return (
    <div className={styles.stage}>
      {result.state === 'ready' && (
        <>
          <Backdrop artwork={result.artwork} />
          <Preview artwork={result.artwork} text={result.text} />
        </>
      )}
      {dropping && <p className={styles.drop}>Drop your picture</p>}
      <ScanBadge status={status} />
    </div>
  )
}

function Preview({ artwork, text }: { artwork: Artwork; text: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!canvas.current) return
    renderToCanvas(artwork.scene, artwork.art, { scale: PREVIEW_SCALE }, canvas.current)
  }, [artwork])
  return (
    <div className={styles.frame}>
      <canvas
        ref={canvas}
        className={styles.preview}
        role="img"
        aria-label={`Preview of a QR code that opens ${text}`}
      />
    </div>
  )
}

/** Fills the stage with a soft wash of the picture's own colours. */
function Backdrop({ artwork }: { artwork: Artwork }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { art } = artwork
  useEffect(() => {
    if (!canvas.current) return
    getPainter(canvas.current).drawImage(art, 0, 0, BACKDROP_SIZE, BACKDROP_SIZE)
  }, [art])
  return (
    <canvas
      ref={canvas}
      className={styles.backdrop}
      width={BACKDROP_SIZE}
      height={BACKDROP_SIZE}
      aria-hidden="true"
    />
  )
}
