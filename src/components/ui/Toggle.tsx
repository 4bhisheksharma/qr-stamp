import styles from './Toggle.module.css'

interface ToggleProps {
  label: string
  on: boolean
  onChange: (on: boolean) => void
}

/** An illuminated rocker switch. */
export function Toggle({ label, on, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className={styles.toggle}
      onClick={() => onChange(!on)}
    >
      {label}
      <span className={styles.rocker} aria-hidden="true">
        <span>I</span>
        <span>O</span>
      </span>
    </button>
  )
}
