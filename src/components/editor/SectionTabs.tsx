import { ResetButton } from './ResetButton'
import styles from './SectionTabs.module.css'
import { SECTIONS, type SectionId } from '../../config/sections'

interface SectionTabsProps {
  active: SectionId
  onSelect: (id: SectionId) => void
}

export function SectionTabs({ active, onSelect }: SectionTabsProps) {
  return (
    <nav className={styles.tabs} aria-label="Settings">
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
      <span className={styles.reset}>
        <ResetButton section={active} iconOnly />
      </span>
    </nav>
  )
}
