import captionUrl from '@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff2?url'
import priceUrl from '@fontsource/bodoni-moda/files/bodoni-moda-latin-600-normal.woff2?url'
import { fontStack, PRINT_FONTS, type PrintFont } from '../../config/fonts'
import type { Scene } from '../scene/types'

const FONT_FILES: Record<string, string> = {
  [PRINT_FONTS.price.family]: priceUrl,
  [PRINT_FONTS.caption.family]: captionUrl,
}

/** Resolves once text on the artwork will draw in the right typeface. */
export async function loadPrintFonts(): Promise<void> {
  const fonts = Object.values(PRINT_FONTS)
  // A font that fails to load falls back to sans-serif, which is still a usable result.
  await Promise.allSettled(
    fonts.map((font) => document.fonts.load(`${font.weight} 32px ${fontStack(font)}`)),
  )
}

/** Font rules with the files embedded, so an SVG looks the same on any computer. */
export async function embedFonts(scene: Scene): Promise<string> {
  const used = new Map<string, PrintFont>()
  for (const op of scene.ops) if (op.kind === 'text') used.set(op.font.family, op.font)

  const rules = await Promise.all(
    [...used.values()].map(async ({ family, weight }) => {
      const response = await fetch(FONT_FILES[family])
      const url = await toDataUrl(await response.blob())
      return `@font-face{font-family:"${family}";font-weight:${weight};src:url(${url}) format("woff2")}`
    }),
  )
  return rules.join('')
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('A font could not be read.'))
    reader.readAsDataURL(blob)
  })
}
