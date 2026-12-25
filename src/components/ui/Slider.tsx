import { useId, useRef, type CSSProperties } from 'react'
import { RANGES, type Range } from '../../config/options'
import { DEFAULT_SETTINGS, type NumericKey } from '../../config/settings'
import { useSetting, useStudio } from '../../store/studio'
import styles from './Slider.module.css'

/** Presses this close in time and place may be a double-click, so they count as one edit. */
const DOUBLE_CLICK_MS = 500
const DOUBLE_CLICK_PX = 4

/** One numeric setting on a single line. Double-click to reset it. */
export function Slider({ setting }: { setting: NumericKey }) {
  const id = useId()
  const range: Range = RANGES[setting]
  const value = useSetting(setting)
  const { adjust, settle } = useStudio.getState()
  const lastPress = useRef({ time: -Infinity, x: 0 })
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
        // Each new press starts a new undo step. Releasing cannot end one, or the two halves of a
        // double-click would each leave a step behind.
        onPointerDown={({ timeStamp: time, clientX: x }) => {
          const last = lastPress.current
          const again =
            time - last.time <= DOUBLE_CLICK_MS && Math.abs(x - last.x) <= DOUBLE_CLICK_PX
          if (!again) settle()
          lastPress.current = { time, x }
        }}
        onKeyDown={(event) => {
          if (!event.repeat) settle()
        }}
        onBlur={settle}
        onDoubleClick={() => {
          adjust(setting, DEFAULT_SETTINGS[setting])
          settle()
        }}
      />
      <output htmlFor={id}>{range.format(value)}</output>
    </div>
  )
}
