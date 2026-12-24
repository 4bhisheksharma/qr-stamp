import { fontStack } from '../../config/fonts'
import { CODE_GRAIN, getPaperTexture, PAPER_TILE } from '../art/paperTexture'
import { createSurface, getPainter, type Painter, type Surface } from '../canvas'
import type { DrawOp, RoundedRect, Scene } from '../scene/types'
import { dotOutline } from './shapes'

export interface CanvasOptions {
  /** Output pixels per scene unit. */
  scale: number
  /** Fill behind the artwork, for formats or checks that cannot be transparent. */
  backdrop?: string
}

const FULL_TURN = Math.PI * 2

export function renderToCanvas(
  scene: Scene,
  art: Surface,
  { scale, backdrop }: CanvasOptions,
  target?: Surface,
): Surface {
  const width = Math.round(scene.width * scale)
  const height = Math.round(scene.height * scale)
  const surface = target ?? createSurface(width, height)
  if (surface.width !== width) surface.width = width
  if (surface.height !== height) surface.height = height

  const p = getPainter(surface)
  p.setTransform(1, 0, 0, 1, 0, 0)
  p.clearRect(0, 0, width, height)
  p.setTransform(width / scene.width, 0, 0, height / scene.height, 0, 0)

  drawPaper(p, scene)
  for (const op of scene.ops) drawOp(p, op, art, scene)
  if (backdrop) {
    p.globalCompositeOperation = 'destination-over'
    p.fillStyle = backdrop
    p.fillRect(0, 0, scene.width, scene.height)
    p.globalCompositeOperation = 'source-over'
  }
  return surface
}

function traceRounded(p: Painter, { x, y, width, height, radius }: RoundedRect) {
  p.beginPath()
  p.roundRect(x, y, width, height, radius)
}

function drawPaper(p: Painter, { width, height, paper }: Scene) {
  p.fillStyle = paper.color
  traceRounded(p, { x: 0, y: 0, width, height, radius: paper.radius })
  p.fill()
  if (!paper.holes.length) return

  p.globalCompositeOperation = 'destination-out'
  p.beginPath()
  for (const { x, y } of paper.holes) {
    p.moveTo(x + paper.holeRadius, y)
    p.arc(x, y, paper.holeRadius, 0, FULL_TURN)
  }
  p.fill()
  p.globalCompositeOperation = 'source-over'
}

/** Only touches what is already painted, so the holes and rounded corners stay clear. */
function drawGrain(p: Painter, { width, height }: Scene, code: RoundedRect) {
  const texture = getPaperTexture()
  const tile = () => {
    for (let y = 0; y < height; y += PAPER_TILE)
      for (let x = 0; x < width; x += PAPER_TILE) p.drawImage(texture, x, y, PAPER_TILE, PAPER_TILE)
  }

  p.save()
  p.globalCompositeOperation = 'source-atop'
  p.save()
  traceRounded(p, code)
  p.rect(0, 0, width, height)
  p.clip('evenodd')
  tile()
  p.restore()

  traceRounded(p, code)
  p.clip()
  p.globalAlpha = CODE_GRAIN
  tile()
  p.restore()
}

function drawOp(p: Painter, op: DrawOp, art: Surface, scene: Scene) {
  switch (op.kind) {
    case 'art':
      p.save()
      traceRounded(p, op.box)
      p.clip()
      p.drawImage(art, op.box.x, op.box.y, op.box.width, op.box.height)
      p.restore()
      return
    case 'fill':
      p.fillStyle = op.color
      traceRounded(p, op.box)
      p.fill()
      return
    case 'outline':
      p.strokeStyle = op.color
      p.lineWidth = op.lineWidth
      traceRounded(p, op.box)
      p.stroke()
      return
    case 'dot':
      p.fillStyle = op.color
      traceDot(p, op)
      p.fill()
      return
    case 'grain':
      drawGrain(p, scene, op.code)
      return
    case 'icon':
      p.save()
      p.translate(op.at.x, op.at.y)
      p.scale(op.scale, op.scale)
      p.fillStyle = op.color
      p.fill(new Path2D(op.path), 'evenodd')
      p.restore()
      return
    case 'text':
      p.fillStyle = op.color
      p.font = `${op.font.weight} ${op.size}px ${fontStack(op.font)}`
      p.textAlign = op.align
      p.textBaseline = 'alphabetic'
      p.fillText(op.text, op.at.x, op.at.y)
  }
}

function traceDot(p: Painter, { shape, center: { x, y }, size }: Extract<DrawOp, { kind: 'dot' }>) {
  const { reach, cornerRadius, waist } = dotOutline(shape, size)
  p.beginPath()
  switch (shape) {
    case 'circle':
      p.arc(x, y, reach, 0, FULL_TURN)
      return
    case 'square':
      p.roundRect(x - reach, y - reach, reach * 2, reach * 2, cornerRadius)
      return
    case 'diamond':
      p.moveTo(x, y - reach)
      p.lineTo(x + reach, y)
      p.lineTo(x, y + reach)
      p.lineTo(x - reach, y)
      p.closePath()
      return
    case 'spark':
      p.moveTo(x, y - reach)
      p.quadraticCurveTo(x + waist, y - waist, x + reach, y)
      p.quadraticCurveTo(x + waist, y + waist, x, y + reach)
      p.quadraticCurveTo(x - waist, y + waist, x - reach, y)
      p.quadraticCurveTo(x - waist, y - waist, x, y - reach)
      p.closePath()
  }
}
