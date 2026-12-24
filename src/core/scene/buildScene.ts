import { fontStack, PRINT_FONTS, type PrintFont } from '../../config/fonts'
import type { Settings } from '../../config/settings'
import { createSurface, getPainter, type Painter } from '../canvas'
import { ModuleRole, type QrMatrix } from '../qr/matrix'
import { dotScale } from './dots'
import { FRAME_STYLES, layoutScene, perforate, QUIET_MODULES, type SceneLayout } from './layout'
import type { DrawOp, RoundedRect, Scene } from './types'
import { watermarkOps } from './watermark'

const STRUCTURAL_SCALE = 0.94
/** Height the caption gives up, so that it never touches the watermark below it. */
const WATERMARK_ROOM = 22

export type SceneSettings = Omit<Settings, 'text' | 'detail' | 'art'>

export interface BuiltScene {
  scene: Scene
  /** Size of one QR module in scene units. */
  moduleSize: number
}

/** Turns the settings into a list of drawing steps. `brightness` holds one value per module. */
export function buildScene(
  matrix: QrMatrix,
  brightness: Float32Array,
  settings: SceneSettings,
): BuiltScene {
  const style = FRAME_STYLES[settings.frame]
  const caption = settings.caption.trim()
  const price = settings.price.trim()
  const footer = caption || price ? 'text' : settings.watermark ? 'mark' : 'none'
  const layout = layoutScene(settings.frame, matrix.size, footer)
  const { width, height, code } = layout

  const ops: DrawOp[] = []
  if (style.border) {
    const { inset, lineWidth, radius } = style.border
    const box = { x: inset, y: inset, width: width - inset * 2, height: height - inset * 2, radius }
    ops.push({ kind: 'outline', box, color: settings.ink, lineWidth })
  }
  const codeBox = { ...code, radius: layout.module }
  ops.push({ kind: 'art', box: codeBox })
  ops.push(...dotOps(matrix, brightness, settings, layout))
  ops.push(...markerOps(matrix, settings, layout))
  if (style.hasFooter) {
    ops.push(...footerOps(caption, price, settings, layout))
    if (settings.watermark) ops.push(...watermarkOps(height, style, settings.ink))
  }

  ops.push({ kind: 'grain', code: codeBox })

  const scene: Scene = {
    width,
    height,
    paper: {
      color: settings.paper,
      radius: style.paperRadius,
      holes: style.perforated ? perforate(width, height, settings.perforation) : [],
      holeRadius: settings.perforation,
    },
    ops,
  }
  return { scene, moduleSize: layout.module }
}

function dotOps(
  { size, dark, roles }: QrMatrix,
  brightness: Float32Array,
  settings: SceneSettings,
  { code, module }: SceneLayout,
): DrawOp[] {
  const ops: DrawOp[] = []
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const index = row * size + col
      const role = roles[index]
      if (role === ModuleRole.Marker) continue

      const isDark = dark[index] === 1
      const structural = role === ModuleRole.Structural
      const u = (col + 0.5) / size
      const v = (row + 0.5) / size
      const scale = structural
        ? STRUCTURAL_SCALE
        : dotScale({ dark: isDark, luminance: brightness[index], u, v }, settings)
      ops.push({
        kind: 'dot',
        shape: structural && settings.shape !== 'square' ? 'circle' : settings.shape,
        center: { x: code.x + u * code.width, y: code.y + v * code.height },
        size: scale * module,
        color: isDark ? settings.ink : settings.paper,
      })
    }
  }
  return ops
}

/** Finder and alignment markers, drawn as nested rounded squares. */
function markerOps(
  { finders, alignments }: QrMatrix,
  { ink, paper }: SceneSettings,
  layout: SceneLayout,
) {
  const { code, module } = layout
  const square = (row: number, col: number, span: number, radius: number): RoundedRect => ({
    x: code.x + col * module,
    y: code.y + row * module,
    width: span * module,
    height: span * module,
    radius: radius * module,
  })
  const fill = (box: RoundedRect, color: string): DrawOp => ({ kind: 'fill', box, color })

  return [
    ...finders.flatMap(({ row, col }) => [
      fill(square(row - 1, col - 1, 9, 1.6), paper),
      fill(square(row, col, 7, 1.8), ink),
      fill(square(row + 1, col + 1, 5, 1.1), paper),
      fill(square(row + 2, col + 2, 3, 0.8), ink),
    ]),
    ...alignments.flatMap(({ row, col }) => [
      fill(square(row - 2, col - 2, 5, 1.2), ink),
      fill(square(row - 1, col - 1, 3, 0.7), paper),
      fill(square(row, col, 1, 0.3), ink),
    ]),
  ]
}

function footerOps(
  caption: string,
  price: string,
  { ink, frame, watermark }: SceneSettings,
  layout: SceneLayout,
) {
  const { code, module, height } = layout
  const top = code.y + code.height + module * QUIET_MODULES
  const bottom = height - FRAME_STYLES[frame].edge - (watermark ? WATERMARK_ROOM : 0)
  const middle = (top + bottom) / 2
  // Capital letters are roughly 0.7 of the font size tall.
  const baseline = (size: number) => middle + size * 0.35
  const left = code.x
  const right = code.x + code.width
  const ops: DrawOp[] = []

  let priceWidth = 0
  if (price) {
    const font = PRINT_FONTS.price
    const size = fitText(price, font, 58, 210)
    priceWidth = measure(price, font, size) + 24
    ops.push({
      kind: 'text',
      text: price,
      at: { x: right, y: baseline(size) },
      align: 'right',
      font,
      size,
      color: ink,
    })
  }
  if (caption) {
    const font = PRINT_FONTS.caption
    const size = fitText(caption, font, price ? 27 : 31, right - left - priceWidth)
    ops.push({
      kind: 'text',
      text: caption,
      // On its own, the caption sits in the middle.
      at: { x: price ? left : (left + right) / 2, y: baseline(size) },
      align: price ? 'left' : 'center',
      font,
      size,
      color: ink,
    })
  }
  return ops
}

let ruler: Painter | null = null

function measure(text: string, font: PrintFont, size: number): number {
  ruler ??= getPainter(createSurface(1, 1))
  ruler.font = `${font.weight} ${size}px ${fontStack(font)}`
  return ruler.measureText(text).width
}

function fitText(text: string, font: PrintFont, size: number, maxWidth: number): number {
  const width = measure(text, font, size)
  return width > maxWidth ? (size * maxWidth) / width : size
}
