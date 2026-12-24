import { useState } from 'react'
import styles from './Lever.module.css'

interface LeverProps {
  action: string
  disabled: boolean
  onPull: () => void
}

/** The machine's main button: a lever that swings down and springs back. */
export function Lever({ action, disabled, onPull }: LeverProps) {
  const [pulled, setPulled] = useState(false)
  return (
    <button
      type="button"
      className={styles.lever}
      data-pulled={pulled}
      disabled={disabled}
      onClick={() => {
        setPulled(true)
        onPull()
      }}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.arm} onAnimationEnd={() => setPulled(false)}>
          <span className={styles.ball} />
        </span>
      </span>
      <span className={styles.action}>{action}</span>
    </button>
  )
}
