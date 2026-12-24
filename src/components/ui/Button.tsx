import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
  size?: 'regular' | 'small'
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
  const classes = [styles.button, styles[variant], styles[size], className]
  return (
    <button
      type="button"
      {...props}
      data-motion={iconMotion}
      className={classes.filter(Boolean).join(' ')}
    />
  )
}
