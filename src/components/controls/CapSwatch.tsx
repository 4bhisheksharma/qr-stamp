import { useId } from 'react'
import type { Option } from '../../config/options'
import styles from './CapSwatch.module.css'

const CRIMPS = 21

/** Outline of a crimped bottle cap in a 100 by 100 box. */
const CAP_PATH = Array.from({ length: CRIMPS * 2 }, (_, i) => {
  const angle = (i / (CRIMPS * 2)) * Math.PI * 2
  const radius = i % 2 ? 44 : 49
  const x = 50 + Math.cos(angle) * radius
  const y = 50 + Math.sin(angle) * radius
  return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
}).join('')

interface CapSwatchProps<T extends string> {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
}

/** A row of bottle caps for choosing a colour. */
export function CapSwatch<T extends string>({
  label,
  options,
  value,
  onChange,
}: CapSwatchProps<T>) {
  const name = useId()
  const selected = options.find((option) => option.value === value)
  return (
    <fieldset className={styles.group}>
      <legend className="control-label">
        {label}: <span className={styles.name}>{selected?.label}</span>
      </legend>
      <div className={styles.row}>
        {options.map((option) => (
          <label key={option.value} className={styles.cap} title={option.label}>
            <input
              type="radio"
              className="visually-hidden"
              name={name}
              aria-label={option.label}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path d={CAP_PATH} fill={option.value} stroke="var(--soot)" strokeWidth="3" />
              <circle cx="50" cy="50" r="34" fill="none" stroke="#808080" strokeWidth="2.5" />
              <path d="M27 42a26 26 0 0 1 20-17" className={styles.shine} />
            </svg>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
