import type { ComponentProps } from 'react'
import styles from './Button.module.css'

interface KeyStyle {
  variant?: 'primary' | 'secondary'
  size?: 'regular' | 'small'
}

interface ButtonProps extends KeyStyle, ComponentProps<'button'> {
  /** How the icon moves while the pointer is over the button. */
  iconMotion?: 'back' | 'forward' | 'spin' | 'shake'
}

/** A mechanical push key that travels down when pressed. */
export function Button({
  variant = 'secondary',
  size = 'regular',
  iconMotion,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      data-motion={iconMotion}
      className={keyClass({ variant, size }, className)}
    />
  )
}

/** Looks like a push key, but goes to another page. */
export function ButtonLink({
  variant = 'secondary',
  size = 'regular',
  className = '',
  ...props
}: KeyStyle & ComponentProps<'a'>) {
  return <a {...props} className={keyClass({ variant, size }, className)} />
}

function keyClass({ variant, size }: Required<KeyStyle>, className: string): string {
  return [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ')
}
