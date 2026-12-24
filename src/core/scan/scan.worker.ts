import { countReadable } from './decode'
import type { ScanView } from './variants'

export interface ScanRequest {
  id: number
  views: ScanView[]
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
    readable: countReadable(data.views, data.expected),
    total: data.views.length,
  }
  self.postMessage(response)
}
