import { getPaperTexture } from '../art/paperTexture'
import { renderToSvg } from '../render/svg'
import type { Artwork } from './artwork'
import { embedFonts } from './fonts'

export async function createSvg({ scene, art }: Artwork): Promise<Blob> {
  const artUrl = art.toDataURL('image/jpeg', 0.92)
  const svg = renderToSvg(scene, {
    artUrl,
    grainUrl: getPaperTexture().toDataURL(),
    fontCss: await embedFonts(scene),
  })
  return new Blob([svg], { type: 'image/svg+xml' })
}
