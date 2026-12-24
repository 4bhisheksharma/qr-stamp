import { useId } from 'react'
import { useSetting, useStudio } from '../../store/studio'
import styles from './TextField.module.css'

interface TextFieldProps {
  label: string
  setting: 'price'
  placeholder?: string
  maxLength?: number
}

/** A field for a few characters on one line. */
export function TextField({ label, setting, ...input }: TextFieldProps) {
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
        onChange={(event) => adjust(setting, event.target.value)}
        onBlur={settle}
      />
    </div>
  )
}
