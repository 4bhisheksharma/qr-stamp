import type { InputHTMLAttributes } from 'react'
import { useId } from 'react'
import { useSetting, useStudio } from '../../store/studio'
import styles from './TextSlot.module.css'

interface TextSlotProps extends Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'inputMode' | 'maxLength' | 'placeholder'
> {
  label: string
  setting: 'text' | 'caption' | 'price'
  hint?: string
  invalid?: boolean
}

/** A text field set into a chrome plate. */
export function TextSlot({ label, setting, hint, invalid = false, ...input }: TextSlotProps) {
  const id = useId()
  const value = useSetting(setting)
  const adjust = useStudio((state) => state.adjust)
  const settle = useStudio((state) => state.settle)
  return (
    <div className={styles.field}>
      <label className="control-label" htmlFor={id}>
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
        aria-invalid={invalid}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => adjust(setting, event.target.value)}
        onBlur={settle}
      />
      {hint && (
        <p id={`${id}-hint`} className={styles.hint} data-invalid={invalid}>
          {hint}
        </p>
      )}
    </div>
  )
}
