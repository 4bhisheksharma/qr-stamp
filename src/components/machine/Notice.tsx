import { useEffect } from 'react'
import { useNotice } from '../../store/notice'
import styles from './Notice.module.css'

const VISIBLE_MS = 3200

/** Short messages from the machine, such as a saved file or a problem. */
export function Notice() {
  const { message, id, clear } = useNotice()

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(clear, VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [message, id, clear])

  return (
    <div className={styles.area} role="status">
      {message && (
        <p key={id} className={styles.notice}>
          {message}
        </p>
      )}
    </div>
  )
}
