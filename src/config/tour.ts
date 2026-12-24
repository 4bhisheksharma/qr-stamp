import type { SectionId } from './sections'

interface TourStep {
  /** The id of the part of the page to point at. */
  target: SectionId | 'preview'
  title: string
  body: string
}

/** What the help button teaches, in the order a stamp is made. */
export const TOUR: readonly TourStep[] = [
  {
    target: 'link',
    title: 'Add your link',
    body: 'Type or paste a web address, or any text. Already have a QR code? Read QR copies the text from a picture of it.',
  },
  {
    target: 'picture',
    title: 'Pick a picture',
    body: 'Use a sample or upload your own. You can also drop or paste one anywhere on the page. Then zoom and move it into place.',
  },
  {
    target: 'dots',
    title: 'Style the dots',
    body: 'Choose a shape and an ink. If the code gets hard to scan, raise Dot size or Scan safety.',
  },
  {
    target: 'frame',
    title: 'Frame it',
    body: 'Make it a stamp, a card or just the code. Then choose a paper, write a caption, and switch the little watermark on or off.',
  },
  {
    target: 'preview',
    title: 'Check that it scans',
    body: 'The label under your design tests it after every change. Aim for “Scans well”.',
  },
  {
    target: 'print',
    title: 'Pull the lever',
    body: 'Choose a format, pull the lever, then download your stamp. Try it with your phone before you print a lot of them.',
  },
]
