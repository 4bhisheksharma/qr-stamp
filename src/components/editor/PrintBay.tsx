import type { CSSProperties } from 'react'
import { FORMATS, SCALES } from '../../config/options'
import type { SectionId } from '../../config/sections'
import type { Artwork } from '../../core/export/artwork'
import { download } from '../../core/export/download'
import { stampJob } from '../../core/export/printJob'
import { copyPicture } from '../../core/export/raster'
import { PRINT_LINES, PRINT_SECONDS, type PrintedFile, type Printer } from '../../hooks/usePrinter'
import { notify, notifyError } from '../../store/notice'
import { useOutput } from '../../store/output'
import { useSetting } from '../../store/studio'
import { Button } from '../ui/Button'
import { Lever } from '../ui/Lever'
import { Segmented } from '../ui/Segmented'
import styles from './PrintBay.module.css'

interface PrintBayProps {
  active: SectionId
  artwork: Artwork | null
  printer: Printer
  onSetUpSheet: () => void
}

/** Pick a format, pull the lever, then collect the file from the tray. */
export function PrintBay({ active, artwork, printer, onSetUpSheet }: PrintBayProps) {
  const { format, scale, setFormat, setScale } = useOutput()
  const caption = useSetting('caption')
  const { paper, file, printing, print } = printer

  const pull = () => {
    if (!artwork) return
    if (format === 'sheet') onSetUpSheet()
    else void print(stampJob(artwork, format, scale, caption))
  }
  const feed = {
    '--feed-time': `${PRINT_SECONDS}s`,
    '--feed-steps': `steps(${PRINT_LINES})`,
  } as CSSProperties

  return (
    <section id="print" className={styles.bay} data-active={active === 'print'} aria-label="Print">
      <div className={styles.keys}>
        <Segmented showLabel label="Format" options={FORMATS} value={format} onChange={setFormat} />
        <Segmented
          showLabel
          label="Picture size"
          options={SCALES}
          value={scale}
          onChange={setScale}
          disabled={format !== 'png'}
        />
      </div>
      <div className={styles.chute}>
        <div className={styles.slot} aria-hidden="true" />
        <div className={styles.tray} style={feed}>
          {paper && <img key={paper.id} className={styles.paper} src={paper.url} alt="" />}
          <p role="status" className={file ? 'visually-hidden' : styles.message}>
            {trayMessage(printing, file)}
          </p>
          {file && <Collect file={file} />}
        </div>
      </div>
      <Lever
        label={printing ? 'Printing' : format === 'sheet' ? 'Set up' : 'Print'}
        disabled={!artwork || printing}
        onPull={pull}
      />
    </section>
  )
}

function trayMessage(printing: boolean, file: PrintedFile | null): string {
  if (printing) return 'Printing'
  return file ? `Printed. Your ${file.type} is ready to download.` : 'Pull the lever to print'
}

function Collect({ file }: { file: PrintedFile }) {
  const save = () => {
    download(file.blob, file.name)
    notify(`Saved ${file.name}`)
  }
  const copy = () =>
    copyPicture(file.blob).then(
      () => notify('Copied to clipboard'),
      (error: unknown) => notifyError(error, 'That could not be copied.'),
    )
  return (
    <div className={styles.collect}>
      <Button variant="primary" onClick={save}>
        Download {file.type}
      </Button>
      {file.type === 'PNG' && <Button onClick={() => void copy()}>Copy</Button>}
    </div>
  )
}
