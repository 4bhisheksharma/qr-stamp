import { AUTHOR } from '../../config/brand'
import { CLOSED_TEST } from '../../config/closedTest'
import { Button } from '../ui/Button'
import { PhoneIcon } from '../ui/icons'
import styles from './Credit.module.css'

export function Credit({ onJoinTest }: { onJoinTest: () => void }) {
  return (
    <footer className={styles.credit}>
      <Button size="small" className={styles.join} onClick={onJoinTest}>
        <PhoneIcon />
        {CLOSED_TEST.action}
      </Button>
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
