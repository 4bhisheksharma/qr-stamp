import { getPaperTexture, PAPER_TILE } from '../core/art/paperTexture'
import { createSurface, getPainter } from '../core/canvas'

/** The page uses a softer version of the stamp's grain, so small labels stay easy to read. */
const PAGE_GRAIN = 0.5

/** Hands the paper grain to the stylesheet, so the page and the stamp share one texture. */
export function applyPaperTexture(): void {
  const texture = getPaperTexture()
  const soft = createSurface(texture.width, texture.height)
  const painter = getPainter(soft)
  painter.globalAlpha = PAGE_GRAIN
  painter.drawImage(texture, 0, 0)

  const { style } = document.documentElement
  style.setProperty('--paper-grain', `url(${soft.toDataURL()})`)
  style.setProperty('--paper-grain-size', `${PAPER_TILE}px`)
}
