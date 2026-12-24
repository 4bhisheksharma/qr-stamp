import type { ButtonHTMLAttributes } from 'react'
import styles from './PushKey.module.css'

interface PushKeyProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: 'plain' | 'hot'
}

/** A momentary push button for one-off actions. */
export function PushKey({ tone = 'plain', className = '', ...props }: PushKeyProps) {
  return (
    <button type="button" {...props} className={`${styles.key} ${styles[tone]} ${className}`} />
  )
}
