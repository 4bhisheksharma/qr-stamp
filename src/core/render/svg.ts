import { fontStack } from '../../config/fonts'
import { CODE_GRAIN, PAPER_TILE } from '../art/paperTexture'
import type { DrawOp, RoundedRect, Scene } from '../scene/types'
import { dotOutline } from './shapes'

export interface SvgAssets {
  /** The prepared picture as a data URL. */
  artUrl: string
  /** One tile of paper grain as a data URL. */
  grainUrl: string
  /** @font-face rules for the printed text, or an empty string. */
  fontCss: string
}

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}
export const escapeXml = (text: string) => text.replace(/[&<>"']/g, (char) => ENTITIES[char])

const ANCHORS = { left: 'start', center: 'middle', right: 'end' } as const

const n = (value: number) => String(Math.round(value * 100) / 100)

const boxAttributes = ({ x, y, width, height, radius }: RoundedRect) =>
  `x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" rx="${n(radius)}"`

export function renderToSvg(scene: Scene, { artUrl, grainUrl, fontCss }: SvgAssets): string {
  const { width, height } = scene
  const artBox = scene.ops.find((op) => op.kind === 'art')?.box
  const defs = [
    fontCss && `<style>${fontCss}</style>`,
    scene.paper.holes.length > 0 && perforationMask(scene),
    `<pattern id="grain" width="${PAPER_TILE}" height="${PAPER_TILE}" patternUnits="userSpaceOnUse"><image href="${grainUrl}" width="${PAPER_TILE}" height="${PAPER_TILE}"/></pattern>`,
    artBox && `<clipPath id="art"><rect ${boxAttributes(artBox)}/></clipPath>`,
  ].filter(Boolean)

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(width)} ${n(height)}" width="${n(width)}" height="${n(height)}">`,
    `<defs>${defs.join('')}</defs>`,
    paper(scene),
    ...scene.ops.map((op) => element(op, artUrl, scene)),
    '</svg>',
  ].join('')
}

function perforationMask({ width, height, paper: { holes, holeRadius } }: Scene) {
  const circles = holes.map(
    ({ x, y }) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(holeRadius)}"/>`,
  )
  return `<mask id="perforation"><rect width="${n(width)}" height="${n(height)}" fill="#fff"/>${circles.join('')}</mask>`
}

const paperMask = ({ paper }: Scene) => (paper.holes.length ? ' mask="url(#perforation)"' : '')

const paperBox = ({ width, height, paper: { radius } }: Scene): RoundedRect => ({
  x: 0,
  y: 0,
  width,
  height,
  radius,
})

const paper = (scene: Scene) =>
  `<rect ${boxAttributes(paperBox(scene))} fill="${scene.paper.color}"${paperMask(scene)}/>`

function grain(scene: Scene, code: RoundedRect) {
  const around = `<path d="${roundedPath(paperBox(scene))}${roundedPath(code)}" fill="url(#grain)" fill-rule="evenodd"/>`
  const over = `<rect ${boxAttributes(code)} fill="url(#grain)" opacity="${CODE_GRAIN}"/>`
  return `<g${paperMask(scene)}>${around}${over}</g>`
}

function roundedPath({ x, y, width, height, radius }: RoundedRect) {
  const corner = (dx: number, dy: number) =>
    `a${n(radius)} ${n(radius)} 0 0 1 ${n(dx * radius)} ${n(dy * radius)}`
  const [across, down] = [n(width - radius * 2), n(height - radius * 2)]
  return `M${n(x + radius)} ${n(y)}h${across}${corner(1, 1)}v${down}${corner(-1, 1)}h-${across}${corner(-1, -1)}v-${down}${corner(1, -1)}Z`
}

function element(op: DrawOp, artUrl: string, scene: Scene): string {
  switch (op.kind) {
    case 'art': {
      const { x, y, width, height } = op.box
      return `<image href="${artUrl}" x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" preserveAspectRatio="none" clip-path="url(#art)"/>`
    }
    case 'fill':
      return `<rect ${boxAttributes(op.box)} fill="${op.color}"/>`
    case 'outline':
      return `<rect ${boxAttributes(op.box)} fill="none" stroke="${op.color}" stroke-width="${n(op.lineWidth)}"/>`
    case 'dot':
      return dot(op)
    case 'grain':
      return grain(scene, op.code)
    case 'icon':
      return `<path d="${op.path}" transform="translate(${n(op.at.x)} ${n(op.at.y)}) scale(${n(op.scale)})" fill="${op.color}" fill-rule="evenodd"/>`
    case 'text': {
      const anchor = ANCHORS[op.align]
      const family = escapeXml(fontStack(op.font))
      return `<text xml:space="preserve" x="${n(op.at.x)}" y="${n(op.at.y)}" text-anchor="${anchor}" font-family="${family}" font-weight="${op.font.weight}" font-size="${n(op.size)}" fill="${op.color}">${escapeXml(op.text)}</text>`
    }
  }
}

function dot({ shape, center, size, color }: Extract<DrawOp, { kind: 'dot' }>): string {
  const { reach, cornerRadius, waist } = dotOutline(shape, size)
  const x = n(center.x)
  const y = n(center.y)
  const [left, right] = [n(center.x - reach), n(center.x + reach)]
  const [top, bottom] = [n(center.y - reach), n(center.y + reach)]
  switch (shape) {
    case 'circle':
      return `<circle cx="${x}" cy="${y}" r="${n(reach)}" fill="${color}"/>`
    case 'square': {
      const box = { x: center.x - reach, y: center.y - reach, width: reach * 2, height: reach * 2 }
      return `<rect ${boxAttributes({ ...box, radius: cornerRadius })} fill="${color}"/>`
    }
    case 'diamond':
      return `<path d="M${x} ${top}L${right} ${y}L${x} ${bottom}L${left} ${y}Z" fill="${color}"/>`
    case 'spark': {
      const [west, east] = [n(center.x - waist), n(center.x + waist)]
      const [north, south] = [n(center.y - waist), n(center.y + waist)]
      return `<path d="M${x} ${top}Q${east} ${north} ${right} ${y}Q${east} ${south} ${x} ${bottom}Q${west} ${south} ${left} ${y}Q${west} ${north} ${x} ${top}Z" fill="${color}"/>`
    }
  }
}
