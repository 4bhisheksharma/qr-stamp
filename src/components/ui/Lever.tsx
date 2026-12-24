import { useState } from 'react'
import styles from './Lever.module.css'

interface LeverProps {
  label: string
  disabled: boolean
  onPull: () => void
}

/** A lever that swings down when pulled and springs back. */
export function Lever({ label, disabled, onPull }: LeverProps) {
  const [pulled, setPulled] = useState(false)
  return (
    <button
      type="button"
      className={styles.lever}
      // The printer sound starts with its own clunk.
      data-sound="none"
      data-pulled={pulled}
      disabled={disabled}
      onClick={() => {
        setPulled(true)
        onPull()
      }}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.ball} onAnimationEnd={() => setPulled(false)} />
      </span>
      <span className={styles.label}>{label}</span>
    </button>
  )
}
