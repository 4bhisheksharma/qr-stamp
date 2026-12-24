/** Everything here is synthesised, so there are no sound files to download. */

interface PrinterSoundOptions {
  /** Seconds from the start of the audio clock. */
  start: number
  /** Seconds the paper takes to feed out. */
  duration: number
  /** Lines printed, one burst of noise for each. */
  lines: number
}

const VOLUME = 0.4

function createNoise(context: BaseAudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  return buffer
}

/** A volume control that rises at once and dies away by the end of the sound. */
function createEnvelope(context: BaseAudioContext, at: number, length: number, peak: number) {
  const envelope = context.createGain()
  envelope.gain.setValueAtTime(0.0001, at)
  envelope.gain.exponentialRampToValueAtTime(peak, at + 0.004)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + length)
  return envelope
}

/** Schedules a lever clunk, a dot-matrix print run and a closing bell. */
export function schedulePrinter(
  context: BaseAudioContext,
  { start, duration, lines }: PrinterSoundOptions,
): void {
  const output = context.createGain()
  output.gain.value = VOLUME
  output.connect(context.destination)
  const noise = createNoise(context)

  const burst = (at: number, length: number, frequency: number, peak: number) => {
    const source = context.createBufferSource()
    source.buffer = noise
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    filter.Q.value = 1.4
    source
      .connect(filter)
      .connect(createEnvelope(context, at, length, peak))
      .connect(output)
    source.start(at, (at * 0.37) % 0.5, length)
  }
  const tone = (
    type: OscillatorType,
    at: number,
    length: number,
    from: number,
    to: number,
    peak: number,
  ) => {
    const oscillator = context.createOscillator()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(from, at)
    oscillator.frequency.exponentialRampToValueAtTime(to, at + length)
    oscillator.connect(createEnvelope(context, at, length, peak)).connect(output)
    oscillator.start(at)
    oscillator.stop(at + length)
  }

  // Lever
  tone('sine', start, 0.14, 150, 48, 0.7)
  burst(start, 0.05, 900, 0.8)

  // Print head: a buzz of pins for each line, then the roller stepping the paper on
  const spacing = duration / lines
  for (let line = 0; line < lines; line++) {
    const at = start + line * spacing
    const pitch = line % 2 ? 205 : 230
    tone('sawtooth', at, spacing * 0.62, pitch, pitch * 1.06, 0.3)
    burst(at, spacing * 0.62, 2600, 2.4)
    burst(at + spacing * 0.72, spacing * 0.2, 700, 1.4)
  }

  // Bell
  const end = start + duration
  tone('sine', end, 0.7, 1760, 1755, 0.5)
  tone('sine', end, 0.45, 2794, 2790, 0.22)
}

let context: AudioContext | null = null

/** Plays the printer. Must be called from a click, which is when browsers allow sound. */
export function playPrinter(duration: number, lines: number): void {
  context ??= new AudioContext()
  void context.resume()
  schedulePrinter(context, { start: context.currentTime + 0.02, duration, lines })
}
