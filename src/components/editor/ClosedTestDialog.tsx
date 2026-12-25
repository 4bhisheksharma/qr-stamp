import { useEffect, useRef } from 'react'
import { CLOSED_TEST, CLOSED_TEST_STAMP } from '../../config/closedTest'
import { renderToCanvas } from '../../core/render/canvas'
import { composeStamp } from '../../core/scene/composeStamp'
import { usePrintFonts } from '../../hooks/usePrintFonts'
import { Button, ButtonLink } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import styles from './ClosedTestDialog.module.css'

const STAMP_SCALE = 1.5

/** Invites people to test the Android app, with a stamp made by this very editor. */
export function ClosedTestDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <Dialog
      ref={dialog}
      size="small"
      title={CLOSED_TEST.action}
      onClose={onClose}
      actions={
        <>
          <Button onClick={() => dialog.current?.close()}>Close</Button>
          <ButtonLink variant="primary" href={CLOSED_TEST.url} target="_blank" rel="noopener">
            Apply to join
          </ButtonLink>
        </>
      }
    >
      <div className={styles.body}>
        <p>QR Stamp for Android is in closed testing. Scan the stamp or open the link to apply.</p>
        <Stamp />
        <a className={styles.link} href={CLOSED_TEST.url} target="_blank" rel="noopener">
          {CLOSED_TEST.url.replace('https://', '')}
        </a>
      </div>
    </Dialog>
  )
}

function Stamp() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const fontsReady = usePrintFonts()
  useEffect(() => {
    if (!canvas.current || !fontsReady) return
    const { scene, art } = composeStamp(CLOSED_TEST_STAMP)
    renderToCanvas(scene, art.surface, { scale: STAMP_SCALE }, canvas.current)
  }, [fontsReady])
  return (
    <canvas
      ref={canvas}
      className={styles.stamp}
      data-ready={fontsReady}
      role="img"
      aria-label={`QR code that opens ${CLOSED_TEST.url}`}
    />
  )
}
