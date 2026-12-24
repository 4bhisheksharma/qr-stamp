import { countReadable } from './decode'
import type { ScanImage } from './variants'

export interface ScanRequest {
  id: number
  images: ScanImage[]
  expected: string
}

export interface ScanResponse {
  id: number
  readable: number
  total: number
}

self.onmessage = ({ data }: MessageEvent<ScanRequest>) => {
  const response: ScanResponse = {
    id: data.id,
    readable: countReadable(data.images, data.expected),
    total: data.images.length,
  }
  self.postMessage(response)
}
