import type { ReactNode } from 'react'
import { sectionInfo, type SectionId } from '../../config/sections'
import { ResetButton } from './ResetButton'
import styles from './Section.module.css'

interface SectionProps {
  id: SectionId
  active: SectionId
  children: ReactNode
}

export function Section({ id, active, children }: SectionProps) {
  const { label } = sectionInfo(id)
  return (
    <section id={id} className={styles.section} data-active={id === active} aria-label={label}>
      <div className={styles.heading}>
        <h2>{label}</h2>
        <ResetButton section={id} />
      </div>
      {children}
    </section>
  )
}
