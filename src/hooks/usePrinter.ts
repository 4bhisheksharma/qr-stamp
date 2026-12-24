import { useRef, useState } from 'react'
import type { PrintJob } from '../core/export/printJob'
import { playPrinter } from '../core/sound/printer'
import { notifyError } from '../store/notice'
import { useOutput } from '../store/output'

/** How long the paper takes to feed out, and in how many steps. Sound and motion share these. */
export const PRINT_SECONDS = 2
export const PRINT_LINES = 22

export interface PrintedFile {
  blob: Blob
  name: string
  type: string
}

interface PrinterState {
  /** The paper in the slot. A new id restarts the feed animation. */
  paper: { id: number; url: string } | null
  /** Set once printing finishes. It is the design as printed, even if the settings change later. */
  file: PrintedFile | null
  printing: boolean
}

const wait = (seconds: number) => new Promise((resolve) => setTimeout(resolve, seconds * 1000))

export function usePrinter() {
  const [state, setState] = useState<PrinterState>({ paper: null, file: null, printing: false })
  const jobCount = useRef(0)

  const print = async (job: PrintJob) => {
    const id = ++jobCount.current
    setState({ paper: { id, url: job.paper }, file: null, printing: true })
    if (useOutput.getState().sound) playPrinter(PRINT_SECONDS, PRINT_LINES)
    try {
      const [blob] = await Promise.all([job.createFile(), wait(PRINT_SECONDS)])
      const file = { blob, name: job.fileName, type: job.type }
      setState((current) => ({ ...current, file, printing: false }))
    } catch (error) {
      setState({ paper: null, file: null, printing: false })
      notifyError(error, 'Printing did not work. Try again.')
    }
  }

  return { ...state, print }
}

export type Printer = ReturnType<typeof usePrinter>
