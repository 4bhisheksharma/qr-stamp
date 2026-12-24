import { useEffect, useRef } from 'react'
import { createSurface, getPainter } from '../../core/canvas'
import type { Artwork } from '../../core/export/artwork'
import { renderToCanvas } from '../../core/render/canvas'
import type { ArtworkResult } from '../../hooks/useArtwork'
import type { ScanStatus } from '../../hooks/useScanCheck'
import { usePressAnimation } from '../../hooks/usePressAnimation'
import { useStudio } from '../../store/studio'
import { ScanBadge } from './ScanBadge'
import styles from './Stage.module.css'

const PREVIEW_SCALE = 2
/** The picture is shrunk to this many pixels, then smoothly enlarged. */
const WASH_DETAIL = 6
const WASH_SIZE = 192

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
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  // Only choices press the stamp. Sliders and typing change it continuously, so they do not.
  const look = useStudio(({ history: { present: s } }) =>
    [s.art, s.uploadIndex, s.shape, s.ink, s.paper, s.frame, s.detail, s.spotlight].join(),
  )
  usePressAnimation(frame, look)

  useEffect(() => {
    if (!canvas.current) return
    renderToCanvas(artwork.scene, artwork.art, { scale: PREVIEW_SCALE }, canvas.current)
  }, [artwork])
  return (
    <div ref={frame} className={styles.frame}>
      <canvas
        ref={canvas}
        className={styles.preview}
        role="img"
        aria-label={`Preview of a QR code that opens ${text}`}
      />
    </div>
  )
}

/**
 * Fills the stage with a soft wash of the picture's own colours. Enlarging a tiny copy is far
 * cheaper than a CSS blur, which would be recalculated on every step of a slider.
 */
function Backdrop({ artwork }: { artwork: Artwork }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { art } = artwork
  useEffect(() => {
    if (!canvas.current) return
    const small = createSurface(WASH_DETAIL, WASH_DETAIL)
    const shrink = getPainter(small)
    shrink.imageSmoothingQuality = 'high'
    shrink.drawImage(art, 0, 0, WASH_DETAIL, WASH_DETAIL)
    const p = getPainter(canvas.current)
    p.imageSmoothingQuality = 'high'
    // Leaves out the outer half pixel, where there is nothing to blend with.
    const inner = WASH_DETAIL - 1
    p.drawImage(small, 0.5, 0.5, inner, inner, 0, 0, WASH_SIZE, WASH_SIZE)
  }, [art])
  return (
    <canvas
      ref={canvas}
      className={styles.backdrop}
      width={WASH_SIZE}
      height={WASH_SIZE}
      aria-hidden="true"
    />
  )
}
