import { createSurface, getPainter, type Surface } from '../canvas'

/** Side of the seamless tile, in scene units (or CSS pixels on the page). */
export const PAPER_TILE = 300

/**
 * How much of the grain is laid over the code itself. Scanners mistake stronger grain for detail,
 * most of all in the 4x download, so raise this only after testing that size.
 */
export const CODE_GRAIN = 0.2

const PIXELS = 360
const FIBRES = 230
/** Opacity of the deepest shading. */
const MAX_SHADE = 0.13
/** Shades are rounded to this many steps, which keeps the exported image small. */
const SHADE_STEPS = 10

type Random = () => number

/** Repeatable random numbers, so the paper looks the same on every visit and in every export. */
function createRandom(seed: number): Random {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const wrap = (value: number) => ((value % PIXELS) + PIXELS) % PIXELS

/** Adds soft bumps that repeat without a seam. `cells` is how many fit across the tile. */
function addBumps(heights: Float32Array, cells: number, strength: number, random: Random) {
  const lattice = Float32Array.from({ length: cells * cells }, random)
  const ease = (t: number) => t * t * (3 - 2 * t)
  for (let y = 0; y < PIXELS; y++) {
    const gy = (y / PIXELS) * cells
    const row = Math.floor(gy)
    const ty = ease(gy - row)
    const nextRow = (row + 1) % cells
    for (let x = 0; x < PIXELS; x++) {
      const gx = (x / PIXELS) * cells
      const col = Math.floor(gx)
      const tx = ease(gx - col)
      const nextCol = (col + 1) % cells
      const top = lattice[row * cells + col] * (1 - tx) + lattice[row * cells + nextCol] * tx
      const bottom =
        lattice[nextRow * cells + col] * (1 - tx) + lattice[nextRow * cells + nextCol] * tx
      heights[y * PIXELS + x] += (top * (1 - ty) + bottom * ty) * strength
    }
  }
}

/** Adds short curved strands pressed into the surface. */
function addFibres(heights: Float32Array, random: Random) {
  for (let i = 0; i < FIBRES; i++) {
    let x = random() * PIXELS
    let y = random() * PIXELS
    let angle = random() * Math.PI * 2
    const bend = (random() - 0.5) * 0.12
    const length = 14 + random() * 34
    const strength = (random() < 0.5 ? -1 : 1) * (0.25 + random() * 0.35)
    for (let step = 0; step < length; step++) {
      heights[Math.floor(wrap(y)) * PIXELS + Math.floor(wrap(x))] += strength
      x += Math.cos(angle)
      y += Math.sin(angle)
      angle += bend
    }
  }
}

function drawTexture(): Surface {
  const random = createRandom(1840)
  const heights = new Float32Array(PIXELS * PIXELS)
  addBumps(heights, 24, 0.5, random)
  addBumps(heights, 90, 0.8, random)
  addBumps(heights, 180, 0.8, random)
  addFibres(heights, random)

  const surface = createSurface(PIXELS, PIXELS)
  const painter = getPainter(surface)
  const image = painter.createImageData(PIXELS, PIXELS)
  const height = (x: number, y: number) => heights[wrap(y) * PIXELS + wrap(x)]
  for (let y = 0; y < PIXELS; y++) {
    for (let x = 0; x < PIXELS; x++) {
      // Light from the top left: slopes facing it brighten and slopes facing away darken.
      const slope = height(x + 1, y + 1) - height(x - 1, y - 1)
      const shade = Math.min(1, Math.abs(slope))
      const index = (y * PIXELS + x) * 4
      image.data.fill(slope > 0 ? 255 : 0, index, index + 3)
      image.data[index + 3] = (Math.round(shade * SHADE_STEPS) / SHADE_STEPS) * MAX_SHADE * 255
    }
  }
  painter.putImageData(image, 0, 0)
  return surface
}

let cached: Surface | null = null

/** A see-through tile of paper grain, to lay over any colour. */
export const getPaperTexture = (): Surface => (cached ??= drawTexture())
