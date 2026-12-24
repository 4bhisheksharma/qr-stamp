import { useId, type CSSProperties } from 'react'
import type { Option } from '../../config/options'
import styles from './Swatches.module.css'

interface SwatchesProps<T extends string> {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
}

/** Colour choices. Each option's value is the CSS colour itself. */
export function Swatches<T extends string>({ label, options, value, onChange }: SwatchesProps<T>) {
  const name = useId()
  return (
    <fieldset className={`plain-fieldset ${styles.row}`} role="radiogroup" aria-label={label}>
      <span className={styles.label}>{label}</span>
      {options.map((option) => (
        <label
          key={option.value}
          className={styles.swatch}
          title={option.label}
          style={{ '--color': option.value } as CSSProperties}
        >
          <input
            type="radio"
            className="visually-hidden"
            name={name}
            aria-label={option.label}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
        </label>
      ))}
    </fieldset>
  )
}
