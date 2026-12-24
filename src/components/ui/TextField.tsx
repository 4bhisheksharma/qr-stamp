import { useId, type InputHTMLAttributes } from 'react'
import { useSetting, useStudio } from '../../store/studio'
import styles from './TextField.module.css'

interface TextFieldProps extends Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'inputMode' | 'maxLength' | 'placeholder'
> {
  label: string
  setting: 'text' | 'caption' | 'price'
  error?: string
}

export function TextField({ label, setting, error, ...input }: TextFieldProps) {
  const id = useId()
  const value = useSetting(setting)
  const { adjust, settle } = useStudio.getState()
  return (
    <div className={styles.field}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        {...input}
        id={id}
        type="text"
        className={styles.input}
        value={value}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => adjust(setting, event.target.value)}
        onBlur={settle}
      />
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
