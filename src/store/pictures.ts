import type { UploadId } from '../config/settings'
import { decodePicture, encodePicture, loadImageFile } from '../core/art/loadImage'
import { notify, notifyError } from './notice'
import { forgetPicture, MAX_PICTURES, readSaved, savePicture } from './savedPictures'
import { useStudio, type Upload } from './studio'

const createId = (): UploadId => `upload-${Math.random().toString(36).slice(2, 12)}`

/** Opens a picture, switches to it, and saves it for the next visit. */
export async function loadPicture(file: File | undefined): Promise<void> {
  if (!file) return
  try {
    const upload: Upload = { id: createId(), picture: await loadImageFile(file) }
    const full = useStudio.getState().uploads.length >= MAX_PICTURES
    useStudio.getState().addUpload(upload)
    const saved = savePicture({ id: upload.id, url: encodePicture(upload.picture) })
    if (!saved) notify('Picture loaded, but this browser has no room to save it.')
    else if (full) notify(`Picture loaded. Only your latest ${MAX_PICTURES} are kept.`)
    else notify('Picture loaded.')
  } catch (error) {
    notifyError(error, 'That picture could not be opened.')
  }
}

export function removePicture(id: UploadId): void {
  useStudio.getState().removeUpload(id)
  notify(forgetPicture(id) ? 'Picture removed.' : 'That picture could not be deleted.')
}

/** Brings back the pictures saved on earlier visits. */
export async function restorePictures(): Promise<void> {
  const results = await Promise.allSettled(
    readSaved().map(async ({ id, url }): Promise<Upload> => ({
      id,
      picture: await decodePicture(url),
    })),
  )
  useStudio
    .getState()
    .restoreUploads(results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : [])))
}
