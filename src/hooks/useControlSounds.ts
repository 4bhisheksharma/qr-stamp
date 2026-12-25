import { useEffect } from 'react'
import { getAudio, prepareAudio, setMuted } from '../core/sound/audio'
import { isControlSound, playControl, playNotch } from '../core/sound/controls'
import { useOutput } from '../store/output'

/** Notches along the full length of a slider. */
const NOTCHES = 24
/** Fast drags skip notches instead of turning into a buzz. */
const MIN_NOTCH_GAP_MS = 32

/**
 * Gives every control a sound from one place, so the controls themselves stay silent and simple.
 * A button can pick its own with `data-sound`, or stay quiet with `data-sound="none"`.
 */
export function useControlSounds(): void {
  useEffect(() => {
    let lastNotch = -1
    let lastTime = 0
    const enabled = () => useOutput.getState().sound

    const onClick = (event: MouseEvent) => {
      // The path is fixed when the click happens, even if the icon under it has since been swapped.
      const button = event.composedPath().find((node) => node instanceof HTMLButtonElement)
      if (!button || !enabled()) return
      const fallback = button.getAttribute('role') === 'switch' ? 'rocker' : 'key'
      const name = button.dataset.sound ?? fallback
      if (isControlSound(name)) playControl(name)
    }
    const onChange = ({ target }: Event) => {
      if (target instanceof HTMLInputElement && target.type === 'radio' && enabled()) {
        playControl('latch')
      }
    }
    const onInput = ({ target, timeStamp }: Event) => {
      if (!(target instanceof HTMLInputElement) || target.type !== 'range' || !enabled()) return
      const min = Number(target.min)
      const position = (Number(target.value) - min) / (Number(target.max) - min)
      const notch = Math.round(position * NOTCHES)
      if (notch === lastNotch || timeStamp - lastTime < MIN_NOTCH_GAP_MS) return
      lastNotch = notch
      lastTime = timeStamp
      playNotch(position)
    }

    // Safari has no idle callback, so it waits a moment instead.
    const idle = window.requestIdleCallback ?? ((task: () => void) => setTimeout(task, 1000))
    idle(prepareAudio)
    // The first press lets sound start, so a slider can be heard from its very first notch.
    const warmUp = () => {
      if (enabled()) getAudio()
    }

    const stopWatching = useOutput.subscribe(({ sound }) => setMuted(!sound))
    document.addEventListener('pointerdown', warmUp, { once: true })
    document.addEventListener('click', onClick)
    document.addEventListener('change', onChange)
    document.addEventListener('input', onInput)
    return () => {
      stopWatching()
      document.removeEventListener('pointerdown', warmUp)
      document.removeEventListener('click', onClick)
      document.removeEventListener('change', onChange)
      document.removeEventListener('input', onInput)
    }
  }, [])
}
