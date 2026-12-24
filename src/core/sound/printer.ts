import { createSynth, getAudio } from './audio'

interface PrinterSoundOptions {
  /** Seconds from the start of the audio clock. */
  start: number
  /** Seconds the paper takes to feed out. */
  duration: number
  /** Lines printed, one burst of noise for each. */
  lines: number
}

const VOLUME = 0.4

/** Schedules a lever clunk, a dot-matrix print run and a closing bell. */
export function schedulePrinter(
  context: BaseAudioContext,
  { start, duration, lines }: PrinterSoundOptions,
): void {
  const { burst, tone } = createSynth(context, VOLUME)

  // Lever
  tone('sine', 150, 48, { at: start, length: 0.14, peak: 0.7 })
  burst(900, { at: start, length: 0.05, peak: 0.8 })

  // Print head: a buzz of pins for each line, then the roller stepping the paper on
  const spacing = duration / lines
  const stroke = spacing * 0.62
  for (let line = 0; line < lines; line++) {
    const at = start + line * spacing
    const pitch = line % 2 ? 205 : 230
    tone('sawtooth', pitch, pitch * 1.06, { at, length: stroke, peak: 0.3 })
    burst(2600, { at, length: stroke, peak: 2.4 })
    burst(700, { at: at + spacing * 0.72, length: spacing * 0.2, peak: 1.4 })
  }

  // Bell
  const end = start + duration
  tone('sine', 1760, 1755, { at: end, length: 0.7, peak: 0.5 })
  tone('sine', 2794, 2790, { at: end, length: 0.45, peak: 0.22 })
}

export function playPrinter(duration: number, lines: number): void {
  const context = getAudio()
  schedulePrinter(context, { start: context.currentTime + 0.02, duration, lines })
}
