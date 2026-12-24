import { countReadable, readText } from './decode'
import type { ScanImage, ScanView } from './variants'

/** Asks how many views of the artwork read as the expected text. */
export interface ScanRequest {
  kind: 'check'
  id: number
  views: ScanView[]
  expected: string
}

export interface ScanResponse {
  id: number
  readable: number
  total: number
}

/** Asks what the code in someone's own picture says. */
export interface ReadRequest {
  kind: 'read'
  images: ScanImage[]
}

export interface ReadResponse {
  text: string | null
}

const answer = (request: ScanRequest | ReadRequest): ScanResponse | ReadResponse =>
  request.kind === 'read'
    ? { text: readText(request.images) }
    : {
        id: request.id,
        readable: countReadable(request.views, request.expected),
        total: request.views.length,
      }

self.onmessage = ({ data }: MessageEvent<ScanRequest | ReadRequest>) =>
  self.postMessage(answer(data))
