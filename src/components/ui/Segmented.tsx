import { useId, type ReactNode } from 'react'
import type { Option } from '../../config/options'
import styles from './Segmented.module.css'

interface SegmentedProps<T extends string> {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
  showLabel?: boolean
  /** Draws something in place of the option's label, which is still announced. */
  renderOption?: (value: T) => ReactNode
}

/** Mechanical keys that latch down one at a time, like a cassette deck. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  showLabel = false,
  renderOption,
}: SegmentedProps<T>) {
  const name = useId()
  return (
    <fieldset className="plain-fieldset" aria-label={label} disabled={disabled}>
      {showLabel && <legend className="field-label">{label}</legend>}
      <div className={styles.track}>
        {options.map((option) => (
          <label key={option.value} className={styles.option} title={option.label}>
            <input
              type="radio"
              className="visually-hidden"
              name={name}
              aria-label={option.label}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className={styles.face}>{renderOption?.(option.value) ?? option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
