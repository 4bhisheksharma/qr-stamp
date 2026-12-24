import { useId, type CSSProperties } from 'react'
import { RANGES, type Range } from '../../config/options'
import { DEFAULT_SETTINGS, type NumericKey } from '../../config/settings'
import { useSetting, useStudio } from '../../store/studio'
import styles from './Slider.module.css'

/** One numeric setting on a single line. Double-click to reset it. */
export function Slider({ setting }: { setting: NumericKey }) {
  const id = useId()
  const range: Range = RANGES[setting]
  const value = useSetting(setting)
  const { adjust, change, settle } = useStudio.getState()
  const fill = (value - range.min) / (range.max - range.min)

  return (
    <div className={styles.slider}>
      <label htmlFor={id}>{range.label}</label>
      <input
        id={id}
        type="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        aria-valuetext={range.format(value)}
        title="Double-click to reset"
        style={{ '--fill': fill } as CSSProperties}
        onChange={(event) => adjust(setting, Number(event.target.value))}
        onPointerUp={settle}
        onKeyUp={settle}
        onBlur={settle}
        onDoubleClick={() => change({ [setting]: DEFAULT_SETTINGS[setting] })}
      />
      <output htmlFor={id}>{range.format(value)}</output>
    </div>
  )
}
