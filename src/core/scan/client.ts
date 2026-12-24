import type { ScanRequest, ScanResponse } from './scan.worker'
import type { ScanView } from './variants'

export type ScanScore = Pick<ScanResponse, 'readable' | 'total'>

/** Runs scan checks off the main thread. Only the latest request reports back. */
export function createScanClient(onResult: (score: ScanScore) => void) {
  const worker = new Worker(new URL('./scan.worker.ts', import.meta.url), { type: 'module' })
  let latest = 0
  worker.onmessage = ({ data }: MessageEvent<ScanResponse>) => {
    if (data.id === latest) onResult(data)
  }
  return {
    check(views: ScanView[], expected: string) {
      const request: ScanRequest = { id: ++latest, views, expected }
      worker.postMessage(
        request,
        views.flat().map((frame) => frame.pixels.buffer),
      )
    },
    cancel: () => void latest++,
    dispose: () => worker.terminate(),
  }
}

export type ScanClient = ReturnType<typeof createScanClient>
