import styles from './Toggle.module.css'

interface ToggleProps {
  label: string
  on: boolean
  onChange: (on: boolean) => void
}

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
      <span className={styles.track} aria-hidden="true" />
    </button>
  )
}
