import { useId, type ReactNode } from 'react'
import { useSetting, useStudio } from '../../store/studio'
import styles from './GrowingField.module.css'

interface GrowingFieldProps {
  label: string
  setting: 'text' | 'caption'
  placeholder?: string
  maxLength?: number
  inputMode?: 'url' | 'text'
  error?: string
  /** A button shown at the end of the label's row. */
  action?: ReactNode
}

/** A text field that gets taller as its text gets longer, up to a limit set in the stylesheet. */
export function GrowingField({ label, setting, error, action, ...field }: GrowingFieldProps) {
  const id = useId()
  const value = useSetting(setting)
  const { adjust, settle } = useStudio.getState()
  return (
    <div className={styles.field}>
      <div className={styles.head}>
        <label className="field-label" htmlFor={id}>
          {label}
        </label>
        {action}
      </div>
      {/* An invisible copy of the text sets the height, and the field stretches to match. */}
      <div className={styles.sizer} data-text={value} data-invalid={Boolean(error)}>
        <textarea
          {...field}
          id={id}
          rows={1}
          value={value}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => adjust(setting, event.target.value)}
          onBlur={settle}
          onKeyDown={(event) => {
            // Enter means "done". Pasted text and Shift+Enter can still span lines.
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              event.currentTarget.blur()
            }
          }}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
