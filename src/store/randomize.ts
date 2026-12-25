import {
  FRAMES,
  INKS,
  PAPERS,
  RANDOM_CAPTIONS,
  SAMPLES,
  SHAPES,
  type Option,
} from '../config/options'
import { isUploadId, type Settings } from '../config/settings'

type Random = () => number

const pick = <T>(items: readonly T[], random: Random): T =>
  items[Math.floor(random() * items.length)]

/** A new caption in place of one of ours. Words someone wrote, or cleared, are left alone. */
function shuffleCaption(current: string, random: Random): string {
  const others = RANDOM_CAPTIONS.filter((caption) => caption !== current)
  return others.length < RANDOM_CAPTIONS.length ? pick(others, random) : current
}

/** Picks a different item from the current one, so every press visibly changes something. */
function pickOther<T extends string>(
  options: readonly Option<T>[],
  current: string,
  random: Random,
): T {
  const others = options.filter((option) => option.value !== current)
  return pick(others, random).value
}

/**
 * A new look for the same link. Tone and dot settings stay put so the result still scans, and a
 * price only ever appears when someone types one.
 */
export function randomizeLook(settings: Settings, random: Random = Math.random): Partial<Settings> {
  const framed = FRAMES.filter((frame) => frame.value !== 'bare')
  return {
    // Someone's own picture is never swapped out for a sample.
    art: isUploadId(settings.art) ? settings.art : pickOther(SAMPLES, settings.art, random),
    shape: pickOther(SHAPES, settings.shape, random),
    ink: pickOther(INKS, settings.ink, random),
    paper: pickOther(PAPERS, settings.paper, random),
    frame: pick(framed, random).value,
    caption: shuffleCaption(settings.caption, random),
  }
}
