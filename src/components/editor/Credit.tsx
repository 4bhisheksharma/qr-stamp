import { AUTHOR } from '../../config/brand'
import styles from './Credit.module.css'

export function Credit() {
  return (
    <footer className={styles.credit}>
      Made with <span aria-label="love">❤️</span> by{' '}
      <a href={AUTHOR.url} target="_blank" rel="noopener">
        {AUTHOR.name}
      </a>
    </footer>
  )
}
