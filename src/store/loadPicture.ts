import { loadImageFile } from '../core/art/loadImage'
import { notify, notifyError } from './notice'
import { useStudio } from './studio'

export async function loadPicture(file: File | undefined): Promise<void> {
  if (!file) return
  try {
    useStudio.getState().addUpload(await loadImageFile(file))
    notify('Picture loaded.')
  } catch (error) {
    notifyError(error, 'That picture could not be opened.')
  }
}
