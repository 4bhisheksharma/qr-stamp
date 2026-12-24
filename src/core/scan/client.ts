import type { ReadRequest, ReadResponse, ScanRequest, ScanResponse } from './scan.worker'
import type { ScanImage, ScanView } from './variants'

export type ScanScore = Pick<ScanResponse, 'readable' | 'total'>

const startWorker = () =>
  new Worker(new URL('./scan.worker.ts', import.meta.url), { type: 'module' })

/** Runs scan checks off the main thread. Only the latest request reports back. */
export function createScanClient(onResult: (score: ScanScore) => void) {
  const worker = startWorker()
  let latest = 0
  worker.onmessage = ({ data }: MessageEvent<ScanResponse>) => {
    if (data.id === latest) onResult(data)
  }
  return {
    check(views: ScanView[], expected: string) {
      const request: ScanRequest = { kind: 'check', id: ++latest, views, expected }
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

/** Looks for a code in the images, off the main thread. Resolves with its text, or null. */
export function readInBackground(images: ScanImage[]): Promise<string | null> {
  const worker = startWorker()
  return new Promise<string | null>((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<ReadResponse>) => resolve(data.text)
    worker.onerror = () => reject(new Error('That picture could not be read. Try again.'))
    const request: ReadRequest = { kind: 'read', images }
    worker.postMessage(
      request,
      images.map((image) => image.pixels.buffer),
    )
  }).finally(() => worker.terminate())
}
