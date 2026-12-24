import type { ReactNode } from 'react'
import styles from './Section.module.css'
import { SECTIONS, type SectionId } from './sections'

interface SectionProps {
  id: SectionId
  active: SectionId
  children: ReactNode
}

export function Section({ id, active, children }: SectionProps) {
  const label = SECTIONS.find((section) => section.id === id)?.label
  return (
    <section id={id} className={styles.section} data-active={id === active} aria-label={label}>
      <h2 className={styles.heading}>{label}</h2>
      {children}
    </section>
  )
}
