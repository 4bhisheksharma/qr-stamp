import type { ScanStatus } from '../../hooks/useScanCheck'
import styles from './ScanBadge.module.css'

const MESSAGES: Record<ScanStatus, { title: string; advice?: string }> = {
  checking: { title: 'Checking' },
  locked: { title: 'Scans well' },
  weak: { title: 'May not scan', advice: 'Increase dot size or scan safety' },
  lost: { title: 'Will not scan', advice: 'Increase dot size and scan safety' },
  empty: { title: 'Add a link to start' },
  'too-long': { title: 'Too much text', advice: 'Shorten the link' },
}

/** Shows whether the finished artwork can really be decoded. */
export function ScanBadge({ status }: { status: ScanStatus }) {
  const { title, advice } = MESSAGES[status]
  return (
    <p className={styles.badge} data-status={status} role="status">
      <strong key={status}>{title}</strong>
      {advice && <span>{advice}</span>}
    </p>
  )
}
