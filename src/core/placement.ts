import type { Point, Rect } from './scene/types'

type Size = Pick<Rect, 'width' | 'height'>

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

const shared = (startA: number, sizeA: number, startB: number, sizeB: number) =>
  Math.max(0, Math.min(startA + sizeA, startB + sizeB) - Math.max(startA, startB))

/**
 * Finds a spot for a card next to `target`: right, left, above or below, whichever covers the
 * least of it. The card always stays inside the window.
 */
export function placeBeside(target: Rect, card: Size, viewport: Size, gap: number): Point {
  const centerX = target.x + (target.width - card.width) / 2
  const centerY = target.y + (target.height - card.height) / 2
  const spots = [
    { x: target.x + target.width + gap, y: centerY },
    { x: target.x - gap - card.width, y: centerY },
    { x: centerX, y: target.y - gap - card.height },
    { x: centerX, y: target.y + target.height + gap },
  ].map(({ x, y }) => ({
    x: clamp(x, gap, viewport.width - card.width - gap),
    y: clamp(y, gap, viewport.height - card.height - gap),
  }))
  const overlap = ({ x, y }: Point) =>
    shared(x, card.width, target.x, target.width) * shared(y, card.height, target.y, target.height)
  return spots.reduce((best, spot) => (overlap(spot) < overlap(best) ? spot : best))
}
