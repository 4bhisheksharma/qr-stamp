import { createSynth, getAudio, type Synth } from './audio'

const VOLUME = 0.3

type Effect = (synth: Synth, at: number) => void

/** Short mechanical sounds, one for each kind of control. */
const EFFECTS = {
  /** A push key bottoming out, then springing back. */
  key: ({ burst, tone }, at) => {
    tone('sine', 210, 90, { at, length: 0.05, peak: 0.55 })
    burst(2200, { at, length: 0.022, peak: 1.3 })
    burst(3400, { at: at + 0.06, length: 0.014, peak: 0.5 })
  },
  /** A cassette-deck key catching on its latch. */
  latch: ({ burst, tone }, at) => {
    tone('triangle', 330, 140, { at, length: 0.045, peak: 0.5 })
    burst(1500, { at, length: 0.025, peak: 1.4 })
    burst(2800, { at: at + 0.032, length: 0.018, peak: 1.1 })
  },
  /** A heavy rocker switch snapping over. */
  rocker: ({ burst, tone }, at) => {
    tone('sine', 160, 60, { at, length: 0.08, peak: 0.8 })
    burst(1100, { at, length: 0.035, peak: 1.6 })
  },
  /** Cards being riffled. */
  shuffle: ({ burst }, at) => {
    for (let card = 0; card < 7; card++) {
      const time = at + card * 0.028 + card * card * 0.0016
      burst(1500 + card * 220, { at: time, length: 0.022, peak: 1.3 })
    }
  },
} as const satisfies Record<string, Effect>

export type ControlSound = keyof typeof EFFECTS

export const isControlSound = (name: string): name is ControlSound => name in EFFECTS

export function scheduleControl(context: BaseAudioContext, name: ControlSound, at: number): void {
  EFFECTS[name](createSynth(context, VOLUME), at)
}

export function playControl(name: ControlSound): void {
  const context = getAudio()
  scheduleControl(context, name, context.currentTime + 0.005)
}

/** One notch of a fader. The pitch rises with its position, from 0 to 1. */
export function scheduleNotch(context: BaseAudioContext, position: number, at: number): void {
  const { burst, tone } = createSynth(context, VOLUME)
  const pitch = 420 + position * 560
  tone('triangle', pitch, pitch * 0.8, { at, length: 0.022, peak: 0.28 })
  burst(3000, { at, length: 0.01, peak: 0.6 })
}

export function playNotch(position: number): void {
  const context = getAudio()
  // Until the browser allows sound, notches would pile up and all play at once.
  if (context.state === 'running') scheduleNotch(context, position, context.currentTime)
}
