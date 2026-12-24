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

function blob(p: Painter, x: number, y: number, rx: number, ry: number, fill: string) {
  p.fillStyle = fill
  p.beginPath()
  p.ellipse(x, y, rx, ry, 0, 0, FULL_TURN)
  p.fill()
}

/** A lava lamp in front of concentric arches. */
function drawLava(p: Painter) {
  p.fillStyle = '#ffd98a'
  p.fillRect(0, 0, ART_SIZE, ART_SIZE)
  const arches = ['#f7a23b', '#ef6a3a', '#d8395a', '#8d2f7f']
  arches.forEach((color, i) => {
    const radius = 250 - i * 38
    p.fillStyle = color
    p.beginPath()
    p.arc(256, 262, radius, Math.PI, 0)
    p.lineTo(256 + radius, ART_SIZE)
    p.lineTo(256 - radius, ART_SIZE)
    p.fill()
  })

  // Glass
  p.beginPath()
  p.moveTo(216, 92)
  p.lineTo(296, 92)
  p.lineTo(346, 384)
  p.lineTo(166, 384)
  p.closePath()
  p.fillStyle = '#ffe9f2'
  p.fill()
  p.save()
  p.clip()
  const wax = '#ff4f7b'
  blob(p, 256, 384, 100, 44, wax)
  blob(p, 226, 306, 36, 44, wax)
  blob(p, 288, 232, 32, 42, wax)
  blob(p, 240, 172, 22, 28, wax)
  disc(p, 272, 122, 13, wax)
  p.fillStyle = '#ff4f7b'
  p.fillRect(212, 320, 34, 60)
  blob(p, 214, 294, 9, 16, '#ffc2d3')
  blob(p, 278, 218, 8, 14, '#ffc2d3')
  p.restore()

  // Cap and base
  p.fillStyle = '#2b2150'
  p.beginPath()
  p.moveTo(228, 44)
  p.lineTo(284, 44)
  p.lineTo(298, 94)
  p.lineTo(214, 94)
  p.fill()
  p.beginPath()
  p.moveTo(160, 382)
  p.lineTo(352, 382)
  p.lineTo(312, 436)
  p.lineTo(350, 492)
  p.lineTo(162, 492)
  p.lineTo(200, 436)
  p.fill()
}

/** A mirror ball throwing coloured rays. */
function drawDisco(p: Painter) {
  const rays = ['#0f7c86', '#f9d65c', '#e9556d', '#fbeed3']
  const rayCount = 24
  for (let i = 0; i < rayCount; i++) {
    p.fillStyle = rays[i % rays.length]
    p.beginPath()
    p.moveTo(256, 256)
    p.arc(256, 256, 380, (i / rayCount) * FULL_TURN, ((i + 1.02) / rayCount) * FULL_TURN)
    p.fill()
  }

  p.fillStyle = '#26203f'
  p.fillRect(250, 0, 12, 110)
  const radius = 158
  disc(p, 256, 262, radius + 8, '#26203f')
  const bands = 11
  const tiles = ['#eaf6ff', '#8fc7e8', '#5b86c9', '#c9e6f6', '#7a5cb0']
  for (let band = 0; band < bands; band++) {
    const from = -Math.PI / 2 + (band / bands) * Math.PI
    const to = from + Math.PI / bands
    const width = Math.cos((from + to) / 2) * radius
    const y = 262 + Math.sin(from) * radius
    const height = (Math.sin(to) - Math.sin(from)) * radius
    const columns = 12
    for (let column = 0; column < columns; column++) {
      const left = -Math.cos((column / columns) * Math.PI) * width
      const right = -Math.cos(((column + 1) / columns) * Math.PI) * width
      p.fillStyle = tiles[(column * 2 + band * 3) % tiles.length]
      p.fillRect(256 + left + 1.5, y + 1.5, Math.max(0, right - left - 3), Math.max(0, height - 3))
    }
  }
  for (const [x, y, size] of [
    [190, 188, 46],
    [420, 96, 34],
    [92, 408, 38],
  ]) {
    p.fillStyle = '#ffffff'
    p.beginPath()
    p.moveTo(x, y - size)
    p.quadraticCurveTo(x, y, x + size, y)
    p.quadraticCurveTo(x, y, x, y + size)
    p.quadraticCurveTo(x, y, x - size, y)
    p.quadraticCurveTo(x, y, x, y - size)
    p.fill()
  }
}

/** A ringed planet over a striped horizon. */
function drawOrbit(p: Painter) {
  p.fillStyle = '#1f3c88'
  p.fillRect(0, 0, ART_SIZE, ART_SIZE)
  for (let i = 0; i < 46; i++) {
    disc(p, (i * 197 + 31) % ART_SIZE, (i * 113 + 17) % 400, 2 + (i % 4) * 1.4, '#fff4d6')
  }
  const stripes = ['#f4c84a', '#ee8b3a', '#dc4b3e', '#a22a5a']
  stripes.forEach((color, i) => {
    p.fillStyle = color
    p.beginPath()
    p.arc(256, 860 + i * 34, 470, 0, FULL_TURN)
    p.fill()
  })

  const ring = (start: number, end: number) => {
    p.save()
    p.translate(256, 214)
    p.rotate(-0.32)
    for (const [rx, ry, width, color] of [
      [218, 54, 24, '#f7d9a0'],
      [184, 42, 12, '#e98f6d'],
    ] as const) {
      p.strokeStyle = color
      p.lineWidth = width
      p.beginPath()
      p.ellipse(0, 0, rx, ry, 0, start, end)
      p.stroke()
    }
    p.restore()
  }
  ring(Math.PI, FULL_TURN)
  disc(p, 256, 214, 128, '#5cc4b5')
  p.save()
  p.beginPath()
  p.arc(256, 214, 128, 0, FULL_TURN)
  p.clip()
  p.translate(256, 214)
  p.rotate(-0.32)
  for (const [y, height, color] of [
    [-104, 30, '#c9efdf'],
    [-42, 22, '#2f9a93'],
    [22, 34, '#c9efdf'],
    [84, 24, '#2f9a93'],
  ] as const) {
    p.fillStyle = color
    p.fillRect(-140, y, 280, height)
  }
  p.restore()
  ring(0, Math.PI)
}

const PAINTERS: Record<SampleId, (p: Painter) => void> = {
  lava: drawLava,
  disco: drawDisco,
  orbit: drawOrbit,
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
