import type { ReactNode } from 'react'
import styles from './LabelTape.module.css'

/** Embossed label-maker tape. */
export function LabelTape({ children }: { children: ReactNode }) {
  return <span className={styles.tape}>{children}</span>
}
