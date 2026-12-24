import { useId, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { RANGES, type Range } from '../../config/options'
import { DEFAULT_SETTINGS, type NumericKey } from '../../config/settings'
import { clamp } from '../../core/math'
import { useSetting, useStudio } from '../../store/studio'
import styles from './Dial.module.css'

/** Pointer travel, in pixels, that covers the whole range. */
const TRAVEL = 180
const SWEEP_DEGREES = 270
const TICKS = 11
const KEY_STEPS = 50

interface DialProps {
  setting: NumericKey
}

/** A rotary control. Drag up or right to increase, use arrow keys, or double-click to reset. */
export function Dial({ setting }: DialProps) {
  const range: Range = RANGES[setting]
  const value = useSetting(setting)
  const adjust = useStudio((state) => state.adjust)
  const change = useStudio((state) => state.change)
  const settle = useStudio((state) => state.settle)
  const labelId = useId()
  const drag = useRef<{ x: number; y: number; value: number } | null>(null)

  const span = range.max - range.min
  const fraction = (value - range.min) / span
  const angle = (fraction - 0.5) * SWEEP_DEGREES

  const snap = (next: number) => {
    const stepped = range.min + Math.round((next - range.min) / range.step) * range.step
    return Number(clamp(stepped, range.min, range.max).toFixed(4))
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, value }
  }
  const onPointerMove = (event: PointerEvent) => {
    if (!drag.current) return
    const travelled = event.clientX - drag.current.x - (event.clientY - drag.current.y)
    adjust(setting, snap(drag.current.value + (travelled / TRAVEL) * span))
  }
  const onPointerEnd = () => {
    drag.current = null
    settle()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = Math.max(range.step, span / KEY_STEPS)
    const targets: Record<string, number> = {
      ArrowUp: value + step,
      ArrowRight: value + step,
      ArrowDown: value - step,
      ArrowLeft: value - step,
      PageUp: value + step * 5,
      PageDown: value - step * 5,
      Home: range.min,
      End: range.max,
    }
    if (!(event.key in targets)) return
    event.preventDefault()
    adjust(setting, snap(targets[event.key]))
  }

  return (
    <div className={styles.dial}>
      <div
        className={styles.face}
        role="slider"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-valuemin={range.min}
        aria-valuemax={range.max}
        aria-valuenow={value}
        aria-valuetext={range.format(value)}
        title="Drag to turn. Double-click to reset."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        onKeyUp={settle}
        onBlur={settle}
        onDoubleClick={() => change({ [setting]: DEFAULT_SETTINGS[setting] })}
      >
        {Array.from({ length: TICKS }, (_, i) => {
          const position = i / (TICKS - 1)
          return (
            <span
              key={i}
              className={styles.tick}
              data-lit={position <= fraction + 0.001}
              style={{ rotate: `${(position - 0.5) * SWEEP_DEGREES}deg` }}
            />
          )
        })}
        <span className={styles.knob} style={{ rotate: `${angle}deg` }} />
      </div>
      <span className={styles.readout} aria-hidden="true">
        {range.format(value)}
      </span>
      <span id={labelId} className={styles.label}>
        {range.label}
      </span>
    </div>
  )
}
