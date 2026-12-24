import type { ScanRequest, ScanResponse } from './scan.worker'
import type { ScanImage } from './variants'

export type ScanScore = Pick<ScanResponse, 'readable' | 'total'>

/** Runs scan checks off the main thread. Only the latest request reports back. */
export function createScanClient(onResult: (score: ScanScore) => void) {
  const worker = new Worker(new URL('./scan.worker.ts', import.meta.url), { type: 'module' })
  let latest = 0
  worker.onmessage = ({ data }: MessageEvent<ScanResponse>) => {
    if (data.id === latest) onResult(data)
  }
  return {
    check(images: ScanImage[], expected: string) {
      const request: ScanRequest = { id: ++latest, images, expected }
      worker.postMessage(
        request,
        images.map((image) => image.pixels.buffer),
      )
    },
    cancel: () => void latest++,
    dispose: () => worker.terminate(),
  }
}

export type ScanClient = ReturnType<typeof createScanClient>
