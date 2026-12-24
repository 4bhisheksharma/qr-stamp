import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { SAMPLES } from '../config/options'
import { isUploadId } from '../config/settings'
import { ART_SIZE, prepareArt, sampleModules } from '../core/art/adjust'
import { getSampleArt } from '../core/art/samples'
import type { Artwork } from '../core/export/artwork'
import { loadPrintFonts } from '../core/export/fonts'
import { createQrMatrix } from '../core/qr/matrix'
import { buildScene } from '../core/scene/buildScene'
import { useSettings, useStudio } from '../store/studio'

export type ArtworkResult =
  { state: 'ready'; artwork: Artwork; text: string } | { state: 'empty' } | { state: 'too-long' }

/**
 * Turns the current settings into artwork. Each stage is cached on its own inputs, so turning
 * a dot dial does not re-encode the link or reprocess the picture.
 */
export function useArtwork(): ArtworkResult {
  // The preview may trail a fast drag by a frame or two, so the slider itself never waits for it.
  const settings = useDeferredValue(useSettings())
  const uploads = useStudio((state) => state.uploads)
  const fontsReady = usePrintFonts()

  const text = settings.text.trim()
  const matrix = useMemo(
    () => (text ? createQrMatrix(text, settings.detail) : null),
    [text, settings.detail],
  )

  const { art: artId } = settings
  const source = useMemo(
    () =>
      isUploadId(artId)
        ? // A removed picture can linger for one frame, because these settings trail the store.
          (uploads.find(({ id }) => id === artId)?.picture ?? getSampleArt(SAMPLES[0].value))
        : getSampleArt(artId),
    [artId, uploads],
  )
  const { zoom, panX, panY, brightness, contrast, saturation } = settings
  const art = useMemo(
    () => prepareArt(source, { zoom, panX, panY, brightness, contrast, saturation }),
    [source, zoom, panX, panY, brightness, contrast, saturation],
  )

  const moduleBrightness = useMemo(
    () => (matrix ? sampleModules(art.luminance, ART_SIZE, matrix.size) : null),
    [art, matrix],
  )

  return useMemo<ArtworkResult>(() => {
    if (!text) return { state: 'empty' }
    if (!matrix || !moduleBrightness) return { state: 'too-long' }
    const { scene, moduleSize } = buildScene(matrix, moduleBrightness, settings)
    return {
      state: 'ready',
      text,
      artwork: { scene, art: art.surface, moduleSize, modules: matrix.size, fontsReady },
    }
  }, [text, matrix, moduleBrightness, settings, art, fontsReady])
}

/** Printed text is measured while the scene is built, so it is rebuilt once the fonts arrive. */
function usePrintFonts(): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let active = true
    void loadPrintFonts().then(() => {
      if (active) setReady(true)
    })
    return () => {
      active = false
    }
  }, [])
  return ready
}
