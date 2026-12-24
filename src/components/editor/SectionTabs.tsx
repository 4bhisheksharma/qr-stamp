import type { CSSProperties } from 'react'
import { ResetButton } from './ResetButton'
import styles from './SectionTabs.module.css'
import { SECTIONS, type SectionId } from '../../config/sections'

interface SectionTabsProps {
  active: SectionId
  onSelect: (id: SectionId) => void
}

export function SectionTabs({ active, onSelect }: SectionTabsProps) {
  const position = SECTIONS.findIndex(({ id }) => id === active)
  return (
    <nav className={styles.bar} aria-label="Settings">
      <div className={styles.tabs} style={{ '--count': SECTIONS.length } as CSSProperties}>
        {SECTIONS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-controls={id}
            aria-pressed={id === active}
            onClick={() => onSelect(id)}
          >
            {label}
          </button>
        ))}
        <span
          className={styles.marker}
          style={{ transform: `translateX(${position * 100}%)` }}
          aria-hidden="true"
        />
      </div>
      <div className={styles.reset}>
        <ResetButton section={active} iconOnly />
      </div>
    </nav>
  )
}
