import { describe, expect, it } from 'vitest'
import { createSurface, getPainter } from '../canvas'
import { createQrMatrix } from '../qr/matrix'
import { composeFixture } from '../../test/fixtures'
import { renderToCanvas } from '../render/canvas'
import { readText } from './decode'
import { createReadViews } from './readViews'

const TEXT = 'https://example.com/menu?table=4'

/** An ordinary QR code with no clear space around it. */
function plainCode(module: number, dark = '#000', light = '#fff') {
  const matrix = createQrMatrix(TEXT, 'coarse')!
  const surface = createSurface(matrix.size * module, matrix.size * module)
  const p = getPainter(surface)
  matrix.dark.forEach((isDark, i) => {
    p.fillStyle = isDark ? dark : light
    p.fillRect((i % matrix.size) * module, Math.floor(i / matrix.size) * module, module, module)
  })
  return surface
}

const read = (picture: ReturnType<typeof createSurface>) => readText(createReadViews(picture))

describe('reading a code from a picture', () => {
  it.each([3, 10, 40])('reads a tightly cropped code with %i pixel modules', (module) =>
    expect(read(plainCode(module))).toBe(TEXT),
  )

  it('finds a small tilted code in a large photo', () => {
    const photo = createSurface(1800, 1350)
    const p = getPainter(photo)
    p.fillStyle = '#d8cfc0'
    p.fillRect(0, 0, 1800, 1350)
    p.translate(1200, 500)
    p.rotate(0.15)
    p.fillStyle = '#fff'
    p.fillRect(-20, -20, 300, 300)
    p.drawImage(plainCode(10), 0, 0, 260, 260)
    expect(read(photo)).toBe(TEXT)
  })

  it('reads a stamp made here', () => {
    const { scene, art, settings } = composeFixture()
    expect(read(renderToCanvas(scene, art.surface, { scale: 2 }))).toBe(settings.text)
  })

  it('finds nothing in a picture without a code', () => {
    expect(read(composeFixture().art.surface)).toBeNull()
  })
})
