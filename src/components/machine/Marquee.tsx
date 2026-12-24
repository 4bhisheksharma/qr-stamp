import { BRAND } from '../../config/brand'
import styles from './Marquee.module.css'

export function Marquee() {
  return (
    <header className={styles.marquee}>
      <h1 className={styles.name}>{BRAND.name}</h1>
      <p className={styles.tagline}>{BRAND.tagline}</p>
    </header>
  )
}
