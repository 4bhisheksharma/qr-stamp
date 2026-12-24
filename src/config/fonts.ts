/** Fonts printed on the artwork itself, as opposed to the machine around it. */
export const PRINT_FONTS = {
  price: { family: 'Chango', weight: 400 },
  caption: { family: 'B612 Mono', weight: 700 },
} as const

export interface PrintFont {
  readonly family: string
  readonly weight: number
}

export const fontStack = (font: PrintFont) => `"${font.family}", sans-serif`
