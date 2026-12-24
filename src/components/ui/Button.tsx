import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
  size?: 'regular' | 'small'
}

/** A mechanical push key that travels down when pressed. */
export function Button({
  variant = 'secondary',
  size = 'regular',
  className = '',
  ...props
}: ButtonProps) {
  const classes = [styles.button, styles[variant], styles[size], className]
  return <button type="button" {...props} className={classes.filter(Boolean).join(' ')} />
}
