import type { UploadId } from '../config/settings'

/** A picture as kept in local storage. */
export interface SavedPicture {
  id: UploadId
  /** The picture as a data URL. */
  url: string
}

const STORAGE_KEY = 'qr-stamp:pictures'

/** How many pictures are kept. More than this would soon fill the few megabytes a site is given. */
export const MAX_PICTURES = 6

const isSavedPicture = (entry: unknown): entry is SavedPicture => {
  const { id, url } = (entry ?? {}) as Partial<SavedPicture>
  return typeof id === 'string' && id.startsWith('upload-') && !!url?.startsWith?.('data:image/')
}

/** Everything saved, oldest first. Empty when storage is blocked or its contents are damaged. */
export function readSaved(): SavedPicture[] {
  try {
    const entries: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(entries) ? entries.filter(isSavedPicture) : []
  } catch {
    return []
  }
}

function write(pictures: SavedPicture[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pictures))
    return true
  } catch {
    // Storage is full or blocked. What was saved before is left as it was.
    return false
  }
}

/** Saves one more picture. Returns false when there is no room for it. */
export const savePicture = (picture: SavedPicture): boolean =>
  write([...readSaved(), picture].slice(-MAX_PICTURES))

/** Deletes a picture. Returns false when it is still saved. */
export function forgetPicture(id: UploadId): boolean {
  const saved = readSaved()
  const rest = saved.filter((picture) => picture.id !== id)
  return rest.length === saved.length || write(rest)
}
