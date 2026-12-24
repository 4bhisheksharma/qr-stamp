/** Fonts printed on the artwork itself, as opposed to the editor around it. */
export const PRINT_FONTS = {
  price: { family: 'Bodoni Moda', weight: 600 },
  caption: { family: 'Instrument Sans', weight: 600 },
} as const

export interface PrintFont {
  readonly family: string
  readonly weight: number
}

export const fontStack = (font: PrintFont) => `"${font.family}", sans-serif`
