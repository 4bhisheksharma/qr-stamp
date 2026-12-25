import { useEffect, useId, type ReactNode, type RefObject } from 'react'
import styles from './Dialog.module.css'

interface DialogProps {
  /** Lets the owner close it with `ref.current.close()`, which then calls `onClose`. */
  ref: RefObject<HTMLDialogElement | null>
  title: string
  /** Buttons along the bottom edge. */
  actions: ReactNode
  size?: 'regular' | 'small'
  onClose: () => void
  children: ReactNode
}

/** A window over the page. It opens as soon as it is rendered. */
export function Dialog({ ref, title, actions, size = 'regular', onClose, children }: DialogProps) {
  const titleId = useId()
  useEffect(() => {
    ref.current?.showModal()
  }, [ref])
  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${styles[size]}`}
      aria-labelledby={titleId}
      onClose={onClose}
    >
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {children}
      <div className={styles.actions}>{actions}</div>
    </dialog>
  )
}
