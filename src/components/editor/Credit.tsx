import { AUTHOR } from '../../config/brand'
import styles from './Credit.module.css'

export function Credit() {
  return (
    <footer className={styles.credit}>
      <span className={styles.lead}>
        Made with{' '}
        <span className={styles.heart} aria-label="love" role="img">
          ❤️
        </span>{' '}
        by{' '}
      </span>
      <a href={AUTHOR.url} target="_blank" rel="noopener">
        {AUTHOR.name}
      </a>
      {' · '}
      <a href="/privacy">Privacy</a>
    </footer>
  )
}
