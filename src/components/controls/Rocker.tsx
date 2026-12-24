import styles from './Rocker.module.css'

interface RockerProps {
  label: string
  on: boolean
  onChange: (on: boolean) => void
}

/** An illuminated on/off rocker switch. */
export function Rocker({ label, on, onChange }: RockerProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className={styles.rocker}
      onClick={() => onChange(!on)}
    >
      <span className={styles.switch} aria-hidden="true">
        <span>I</span>
        <span>O</span>
      </span>
      {label}
    </button>
  )
}
