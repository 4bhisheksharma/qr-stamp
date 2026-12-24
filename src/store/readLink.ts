import { loadImageFile } from '../core/art/loadImage'
import { readInBackground } from '../core/scan/client'
import { createReadViews, READ_SIDE } from '../core/scan/readViews'
import { notify, notifyError } from './notice'
import { useStudio } from './studio'

/** Most codes are found before this, so the message only shows when there is a real wait. */
const SLOW_MS = 400

/** Finds the QR code in a picture and puts what it says in the link field. */
export async function readLink(file: File | undefined): Promise<void> {
  if (!file) return
  const slow = setTimeout(() => notify('Looking for a QR code…'), SLOW_MS)
  try {
    const picture = await loadImageFile(file, READ_SIDE)
    const text = await readInBackground(createReadViews(picture))
    if (!text) {
      notify('No QR code found. Try a sharper or closer picture.')
      return
    }
    useStudio.getState().change({ text })
    notify('Copied from your QR code.')
  } catch (error) {
    notifyError(error, 'That picture could not be opened.')
  } finally {
    clearTimeout(slow)
  }
}
