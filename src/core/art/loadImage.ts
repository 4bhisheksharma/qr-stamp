import { createSurface, getPainter, type Surface } from '../canvas'

const MAX_SIDE = 1024

/** Decodes an image file into a surface no larger than 1024 pixels a side. */
export async function loadImageFile(file: File): Promise<Surface> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not a picture.')

  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode().catch(() => {
      throw new Error('That picture could not be opened. Try a PNG or JPG.')
    })
    // An SVG without a fixed size reports zero, so give it a square.
    const naturalWidth = image.naturalWidth || MAX_SIDE
    const naturalHeight = image.naturalHeight || MAX_SIDE
    const shrink = Math.min(1, MAX_SIDE / Math.max(naturalWidth, naturalHeight))
    const width = Math.max(1, Math.round(naturalWidth * shrink))
    const height = Math.max(1, Math.round(naturalHeight * shrink))
    const surface = createSurface(width, height)
    const painter = getPainter(surface)
    // Transparent pictures get a white backing so their brightness reads correctly.
    painter.fillStyle = '#ffffff'
    painter.fillRect(0, 0, width, height)
    painter.drawImage(image, 0, 0, width, height)
    return surface
  } finally {
    URL.revokeObjectURL(url)
  }
}
