export type Surface = HTMLCanvasElement
export type Painter = CanvasRenderingContext2D

export function createSurface(width: number, height: number): Surface {
  const surface = document.createElement('canvas')
  surface.width = width
  surface.height = height
  return surface
}

export function getPainter(surface: Surface, options?: CanvasRenderingContext2DSettings): Painter {
  const painter = surface.getContext('2d', options)
  if (!painter) throw new Error('This browser could not create a drawing surface.')
  return painter
}
