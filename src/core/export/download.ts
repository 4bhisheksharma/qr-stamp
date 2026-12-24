import { BRAND } from '../../config/brand'

/** Builds a file name from the caption, such as "qr-stamp-this-way-in.png". */
export function fileName(caption: string, extension: string): string {
  const slug = caption
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${[BRAND.fileSlug, slug].filter(Boolean).join('-')}.${extension}`
}

export function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Give the browser time to start reading the file before it is released.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
