/** Shared by every sound. All sounds are synthesised, so there are no files to download. */

let context: AudioContext | null = null

/** Opening the audio system can take over 100 ms, so it is done ahead of time, while idle. */
export function prepareAudio(): void {
  context ??= new AudioContext()
}

/** The page's audio output. Browsers only let it start from a click, tap or key press. */
export function getAudio(): AudioContext {
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

const noiseByContext = new WeakMap<BaseAudioContext, AudioBuffer>()

/** One second of white noise, made once per context. */
function getNoise(context: BaseAudioContext): AudioBuffer {
  const cached = noiseByContext.get(context)
  if (cached) return cached
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  noiseByContext.set(context, buffer)
  return buffer
}

interface Sound {
  /** Start time on the audio clock, in seconds. */
  at: number
  length: number
  /** Loudness at the start. It dies away by the end. */
  peak: number
}

/** The two building blocks every effect is made from. */
export function createSynth(context: BaseAudioContext, volume: number) {
  const output = context.createGain()
  output.gain.value = volume
  output.connect(context.destination)

  const envelope = ({ at, length, peak }: Sound) => {
    const gain = context.createGain()
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(peak, at + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
    gain.connect(output)
    return gain
  }

  return {
    /** A burst of noise around one frequency: clicks, clacks and paper. */
    burst(frequency: number, sound: Sound) {
      const source = context.createBufferSource()
      source.buffer = getNoise(context)
      const filter = context.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = frequency
      filter.Q.value = 1.4
      source.connect(filter).connect(envelope(sound))
      source.start(sound.at, Math.random() * 0.5, sound.length)
    },
    /** A pitched sound that glides between two frequencies: thumps, buzzes and bells. */
    tone(type: OscillatorType, from: number, to: number, sound: Sound) {
      const oscillator = context.createOscillator()
      oscillator.type = type
      oscillator.frequency.setValueAtTime(from, sound.at)
      oscillator.frequency.exponentialRampToValueAtTime(to, sound.at + sound.length)
      oscillator.connect(envelope(sound))
      oscillator.start(sound.at)
      oscillator.stop(sound.at + sound.length)
    },
  }
}

export type Synth = ReturnType<typeof createSynth>
