import type { SampleId } from '../../config/settings'
import { createSurface, getPainter, type Painter, type Surface } from '../canvas'
import { ART_SIZE } from './adjust'

const FULL_TURN = Math.PI * 2

function disc(p: Painter, x: number, y: number, radius: number, fill: string) {
  p.fillStyle = fill
  p.beginPath()
  p.arc(x, y, radius, 0, FULL_TURN)
  p.fill()
}

type Stops = readonly (readonly [offset: number, color: string])[]

function verticalFade(p: Painter, top: number, bottom: number, stops: Stops) {
  const fade = p.createLinearGradient(0, top, 0, bottom)
  for (const [offset, color] of stops) fade.addColorStop(offset, color)
  return fade
}

/** Fills everything below a smooth line through evenly spaced heights. */
function hill(p: Painter, heights: readonly number[], fill: string | CanvasGradient) {
  const step = ART_SIZE / (heights.length - 1)
  p.beginPath()
  p.moveTo(0, heights[0])
  for (let i = 1; i < heights.length; i++) {
    const middle = (i - 0.5) * step
    p.bezierCurveTo(middle, heights[i - 1], middle, heights[i], i * step, heights[i])
  }
  p.lineTo(ART_SIZE, ART_SIZE)
  p.lineTo(0, ART_SIZE)
  p.closePath()
  p.fillStyle = fill
  p.fill()
}

/** Layered sand dunes under a low sun. */
function drawDunes(p: Painter) {
  p.fillStyle = verticalFade(p, 0, 330, [
    [0, '#6fa3c7'],
    [0.55, '#f3c9ae'],
    [1, '#fbe3c4'],
  ])
  p.fillRect(0, 0, ART_SIZE, ART_SIZE)
  disc(p, 330, 176, 74, '#fff3d6')
  disc(p, 330, 176, 58, '#f58a5b')

  const layers = [
    { heights: [262, 236, 280, 246, 270], from: '#e9a98f', to: '#d98c78' },
    { heights: [330, 300, 268, 318, 292], from: '#d9785f', to: '#b9564f' },
    { heights: [352, 392, 338, 352, 396], from: '#a8475a', to: '#7d3352' },
    { heights: [452, 410, 436, 402, 428], from: '#553055', to: '#33234a' },
  ]
  for (const { heights, from, to } of layers) {
    const fade = verticalFade(p, Math.min(...heights), Math.max(...heights) + 90, [
      [0, from],
      [1, to],
    ])
    hill(p, heights, fade)
  }
}

/** One large flower with overlapping translucent petals. */
function drawBloom(p: Painter) {
  p.fillStyle = verticalFade(p, 0, ART_SIZE, [
    [0, '#dfeee6'],
    [1, '#a9d0c3'],
  ])
  p.fillRect(0, 0, ART_SIZE, ART_SIZE)

  const petals = (count: number, length: number, width: number, turn: number, color: string) => {
    for (let i = 0; i < count; i++) {
      p.save()
      p.translate(256, 256)
      p.rotate(turn + (i / count) * FULL_TURN)
      p.beginPath()
      p.moveTo(0, 0)
      p.bezierCurveTo(-width, -length * 0.45, -width * 0.7, -length, 0, -length)
      p.bezierCurveTo(width * 0.7, -length, width, -length * 0.45, 0, 0)
      p.fillStyle = color
      p.fill()
      p.restore()
    }
  }
  petals(8, 262, 104, 0.39, '#2f7f6f')
  petals(8, 232, 112, 0, '#f29bab')
  petals(8, 184, 88, 0.39, 'rgb(222 74 110 / 0.88)')
  petals(8, 126, 62, 0, 'rgb(158 34 84 / 0.88)')
  disc(p, 256, 256, 44, '#f7c95c')
  for (let i = 0; i < 24; i++) {
    const angle = i * 2.4
    const radius = 6 + i * 1.35
    disc(p, 256 + Math.cos(angle) * radius, 256 + Math.sin(angle) * radius, 3, '#b8702a')
  }
}

/** Overlapping waves beneath a pale moon. */
function drawTide(p: Painter) {
  p.fillStyle = verticalFade(p, 0, 300, [
    [0, '#1d3b66'],
    [1, '#7fb4c9'],
  ])
  p.fillRect(0, 0, ART_SIZE, ART_SIZE)
  disc(p, 172, 146, 92, 'rgb(255 255 255 / 0.18)')
  disc(p, 172, 146, 66, '#fbf3df')

  const waves = [
    { heights: [250, 216, 262, 226, 256, 222], color: '#bfe3e0' },
    { heights: [286, 312, 268, 306, 272, 300], color: '#5fb6b8' },
    { heights: [356, 322, 362, 326, 358, 330], color: '#2b8a9c' },
    { heights: [392, 420, 382, 416, 380, 412], color: '#1f5f86' },
    { heights: [462, 436, 468, 438, 466, 440], color: '#1b3a63' },
  ]
  for (const { heights, color } of waves) {
    hill(
      p,
      heights.map((height) => height - 7),
      '#f2fbf8',
    )
    hill(p, heights, color)
  }
}

const PAINTERS: Record<SampleId, (p: Painter) => void> = {
  dunes: drawDunes,
  bloom: drawBloom,
  tide: drawTide,
}

const cache = new Map<SampleId, Surface>()

export function getSampleArt(id: SampleId): Surface {
  const cached = cache.get(id)
  if (cached) return cached
  const surface = createSurface(ART_SIZE, ART_SIZE)
  PAINTERS[id](getPainter(surface))
  cache.set(id, surface)
  return surface
}
