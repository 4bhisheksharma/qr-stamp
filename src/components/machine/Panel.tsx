import type { ReactNode } from 'react'
import { LabelTape } from '../controls/LabelTape'
import styles from './Panel.module.css'

interface PanelProps {
  step: number
  title: string
  wide?: boolean
  children: ReactNode
}

/** One numbered step on the front of the machine. */
export function Panel({ step, title, wide = false, children }: PanelProps) {
  return (
    <section className={styles.panel} data-wide={wide} aria-label={title}>
      <h2 className={styles.heading}>
        <span className={styles.step}>{step}</span>
        <LabelTape>{title}</LabelTape>
      </h2>
      <div className={styles.controls}>{children}</div>
    </section>
  )
}
