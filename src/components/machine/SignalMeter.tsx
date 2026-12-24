import type { ScanStatus } from '../../hooks/useScanCheck'
import styles from './SignalMeter.module.css'

const BARS = 9

interface Reading {
  title: string
  advice: string
  bars: number
}

const READINGS: Record<ScanStatus, Reading> = {
  locked: {
    title: 'LOCKED',
    advice: 'Reads clearly. Test with your phone before printing.',
    bars: 9,
  },
  weak: { title: 'WEAK', advice: 'May not scan. Turn up Dot size or Scan safety.', bars: 4 },
  lost: { title: 'NO SIGNAL', advice: 'Will not scan. Turn up Dot size and Scan safety.', bars: 1 },
  checking: { title: 'TUNING', advice: 'Checking that it scans.', bars: 0 },
  empty: { title: 'STANDBY', advice: 'Add a link to begin.', bars: 0 },
  'too-long': { title: 'OVERLOAD', advice: 'Shorten the text so it fits in one code.', bars: 0 },
}

/** Shows whether the finished artwork can really be decoded. */
export function SignalMeter({ status }: { status: ScanStatus }) {
  const { title, advice, bars } = READINGS[status]
  return (
    <div className={styles.meter} data-status={status} role="status">
      <span className={styles.bars} aria-hidden="true">
        {Array.from({ length: BARS }, (_, i) => (
          <span key={i} data-lit={i < bars} />
        ))}
      </span>
      <span className={styles.title}>
        <span className="visually-hidden">Scan check: </span>
        {title}
      </span>
      <span className={styles.advice}>{advice}</span>
    </div>
  )
}
