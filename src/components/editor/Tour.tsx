import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { SectionId } from '../../config/sections'
import { TOUR } from '../../config/tour'
import { placeBeside } from '../../core/placement'
import type { Rect } from '../../core/scene/types'
import { Button } from '../ui/Button'
import styles from './Tour.module.css'

/** Space between the highlighted part and the card, and between the card and the window edge. */
const GAP = 12

interface TourProps {
  /** Brings a section into view on small screens, where only one shows at a time. */
  onShowSection: (id: SectionId) => void
  onClose: () => void
}

interface Placement {
  highlight: Rect
  card: { x: number; y: number }
}

/** Walks through the page, lighting up the real controls one group at a time. */
export function Tour({ onShowSection, onClose }: TourProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const [index, setIndex] = useState(0)
  const [placement, setPlacement] = useState<Placement | null>(null)
  const { target, title, body } = TOUR[index]
  const last = index === TOUR.length - 1

  useEffect(() => {
    dialog.current?.showModal()
    // The browser would pick the first button, which is Skip.
    next.current?.focus()
  }, [])

  useLayoutEffect(() => {
    if (target !== 'preview') onShowSection(target)
    const place = () => {
      const element = document.getElementById(target)
      if (!element || !card.current) return
      const { x, y, width, height } = element.getBoundingClientRect()
      const highlight = { x, y, width, height }
      const size = { width: card.current.offsetWidth, height: card.current.offsetHeight }
      const viewport = { width: window.innerWidth, height: window.innerHeight }
      setPlacement({ highlight, card: placeBeside(highlight, size, viewport, GAP) })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [target, onShowSection])

  const go = (step: number) =>
    setIndex((current) => Math.max(0, Math.min(TOUR.length - 1, current + step)))

  return (
    <dialog
      ref={dialog}
      className={styles.tour}
      aria-labelledby="tour-title"
      aria-describedby="tour-body"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(1)
        if (event.key === 'ArrowLeft') go(-1)
      }}
    >
      {placement && (
        <div
          className={styles.highlight}
          style={boxStyle(placement.highlight)}
          aria-hidden="true"
        />
      )}
      <div
        ref={card}
        className={styles.card}
        style={placement ? { left: placement.card.x, top: placement.card.y } : undefined}
      >
        <div aria-live="polite">
          <p className={styles.count}>
            Step {index + 1} of {TOUR.length}
          </p>
          <h2 id="tour-title" className={styles.title}>
            {title}
          </h2>
          <p id="tour-body" className={styles.body}>
            {body}
          </p>
        </div>
        <div className={styles.actions}>
          {!last && (
            <button type="button" className={styles.skip} onClick={() => dialog.current?.close()}>
              Skip
            </button>
          )}
          {index > 0 && <Button onClick={() => go(-1)}>Back</Button>}
          <Button
            ref={next}
            variant="primary"
            onClick={() => (last ? dialog.current?.close() : go(1))}
          >
            {last ? 'Done' : 'Next'}
          </Button>
        </div>
      </div>
    </dialog>
  )
}

const boxStyle = ({ x, y, width, height }: Rect): CSSProperties => ({
  left: x,
  top: y,
  width,
  height,
})
