import { fontStack } from '../../config/fonts'
import type { DrawOp, RoundedRect, Scene } from '../scene/types'
import { dotOutline } from './shapes'

export interface SvgAssets {
  /** The prepared picture as a data URL. */
  artUrl: string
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

const n = (value: number) => String(Math.round(value * 100) / 100)

const boxAttributes = ({ x, y, width, height, radius }: RoundedRect) =>
  `x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" rx="${n(radius)}"`

export function renderToSvg(scene: Scene, { artUrl, fontCss }: SvgAssets): string {
  const { width, height } = scene
  const artBox = scene.ops.find((op) => op.kind === 'art')?.box
  const defs = [
    fontCss && `<style>${fontCss}</style>`,
    scene.paper.holes.length > 0 && perforationMask(scene),
    artBox && `<clipPath id="art"><rect ${boxAttributes(artBox)}/></clipPath>`,
  ].filter(Boolean)

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(width)} ${n(height)}" width="${n(width)}" height="${n(height)}">`,
    `<defs>${defs.join('')}</defs>`,
    paper(scene),
    ...scene.ops.map((op) => element(op, artUrl)),
    '</svg>',
  ].join('')
}

function perforationMask({ width, height, paper: { holes, holeRadius } }: Scene) {
  const circles = holes.map(
    ({ x, y }) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(holeRadius)}"/>`,
  )
  return `<mask id="perforation"><rect width="${n(width)}" height="${n(height)}" fill="#fff"/>${circles.join('')}</mask>`
}

function paper({ width, height, paper: { color, radius, holes } }: Scene) {
  const mask = holes.length ? ' mask="url(#perforation)"' : ''
  return `<rect ${boxAttributes({ x: 0, y: 0, width, height, radius })} fill="${color}"${mask}/>`
}

function element(op: DrawOp, artUrl: string): string {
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
    case 'text': {
      const anchor = op.align === 'right' ? 'end' : 'start'
      const family = escapeXml(fontStack(op.font))
      return `<text x="${n(op.at.x)}" y="${n(op.at.y)}" text-anchor="${anchor}" font-family="${family}" font-weight="${op.font.weight}" font-size="${n(op.size)}" fill="${op.color}">${escapeXml(op.text)}</text>`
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
