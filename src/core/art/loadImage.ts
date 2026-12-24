import { createSurface, getPainter, type Surface } from '../canvas'

const PICTURE_SIDE = 1024

/** Decodes an image file into a surface no larger than `maxSide` pixels a side. */
export async function loadImageFile(file: File, maxSide = PICTURE_SIDE): Promise<Surface> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not a picture.')

  const url = URL.createObjectURL(file)
  try {
    return await decodePicture(url, maxSide)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Draws the picture behind a URL onto a surface. */
export async function decodePicture(url: string, maxSide = PICTURE_SIDE): Promise<Surface> {
  const image = new Image()
  image.src = url
  await image.decode().catch(() => {
    throw new Error('That picture could not be opened. Try a PNG or JPG.')
  })
  // An SVG without a fixed size reports zero, so give it a square.
  const naturalWidth = image.naturalWidth || maxSide
  const naturalHeight = image.naturalHeight || maxSide
  const shrink = Math.min(1, maxSide / Math.max(naturalWidth, naturalHeight))
  const width = Math.max(1, Math.round(naturalWidth * shrink))
  const height = Math.max(1, Math.round(naturalHeight * shrink))
  const surface = createSurface(width, height)
  const painter = getPainter(surface)
  // Transparent pictures get a white backing so their brightness reads correctly.
  painter.fillStyle = '#ffffff'
  painter.fillRect(0, 0, width, height)
  painter.drawImage(image, 0, 0, width, height)
  return surface
}

/** The picture as a data URL, small enough to keep several in local storage. */
export const encodePicture = (picture: Surface): string => picture.toDataURL('image/jpeg', 0.85)
