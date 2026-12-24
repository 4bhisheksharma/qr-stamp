import { useEffect, useRef, useState } from 'react'
import { renderToCanvas } from '../../core/render/canvas'
import type { ArtworkResult } from '../../hooks/useArtwork'
import { Rocker } from '../controls/Rocker'
import styles from './CrtScreen.module.css'

const PREVIEW_SCALE = 2

interface CrtScreenProps {
  result: ArtworkResult
  /** True while a file is being dragged over the page. */
  dropping: boolean
}

export function CrtScreen({ result, dropping }: CrtScreenProps) {
  const [glass, setGlass] = useState(true)
  const message = dropping ? 'DROP PICTURE' : emptyMessage(result)
  return (
    <div>
      <div className={styles.bezel}>
        <div className={styles.tube}>
          {result.state === 'ready' && <Preview result={result} />}
          {message && <p className={styles.message}>{message}</p>}
          {glass && <div className={styles.glass} />}
        </div>
      </div>
      <div className={styles.under}>
        <Rocker label="Screen glass" on={glass} onChange={setGlass} />
        {result.state === 'ready' && (
          <span className={styles.grid}>
            Grid {result.artwork.modules} x {result.artwork.modules}
          </span>
        )}
      </div>
    </div>
  )
}

function emptyMessage(result: ArtworkResult): string | null {
  if (result.state === 'empty') return 'INSERT LINK'
  if (result.state === 'too-long') return 'TEXT TOO LONG'
  return null
}

function Preview({ result }: { result: Extract<ArtworkResult, { state: 'ready' }> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { artwork, text } = result

  useEffect(() => {
    if (!canvas.current) return
    renderToCanvas(artwork.scene, artwork.art, { scale: PREVIEW_SCALE }, canvas.current)
  }, [artwork])

  return (
    <canvas
      ref={canvas}
      className={styles.preview}
      role="img"
      aria-label={`Preview of a QR code that opens ${text}`}
    />
  )
}
