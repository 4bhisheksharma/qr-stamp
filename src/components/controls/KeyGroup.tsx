import { useId } from 'react'
import type { Option } from '../../config/options'
import styles from './KeyGroup.module.css'

interface KeyGroupProps<T extends string> {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
  hideLabel?: boolean
}

/** Mechanical keys that latch down, one at a time, like a cassette deck. */
export function KeyGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  hideLabel = false,
}: KeyGroupProps<T>) {
  const name = useId()
  return (
    <fieldset className={styles.group} disabled={disabled}>
      <legend className={hideLabel ? 'visually-hidden' : 'control-label'}>{label}</legend>
      <div className={styles.keys}>
        {options.map((option) => (
          <label key={option.value} className={styles.key}>
            <input
              type="radio"
              className="visually-hidden"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className={styles.cap}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
