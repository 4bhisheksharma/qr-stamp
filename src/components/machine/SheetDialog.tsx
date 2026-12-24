import { useEffect, useMemo, useRef, useState } from 'react'
import { PAGE_SIZES, SHEET_LAYOUTS, STAMP_WIDTHS } from '../../config/options'
import type { Artwork } from '../../core/export/artwork'
import { download, fileName } from '../../core/export/download'
import { cutMarks, layoutSheet, MIN_MODULE_MM } from '../../core/export/sheetLayout'
import { createSheetPdf } from '../../core/export/sheetPdf'
import { renderToCanvas } from '../../core/render/canvas'
import { notify } from '../../store/notice'
import { useOutput } from '../../store/output'
import { useSetting } from '../../store/studio'
import { KeyGroup } from '../controls/KeyGroup'
import { LabelTape } from '../controls/LabelTape'
import { PushKey } from '../controls/PushKey'
import { Rocker } from '../controls/Rocker'
import styles from './SheetDialog.module.css'

interface SheetDialogProps {
  artwork: Artwork
  onClose: () => void
}

export function SheetDialog({ artwork, onClose }: SheetDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { sheet, setSheet } = useOutput()
  const caption = useSetting('caption')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const full = sheet.layout === 'full'

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  const layout = useMemo(() => layoutSheet(sheet, artwork.scene), [sheet, artwork])
  const count = layout.positions.length
  const moduleMm = (artwork.moduleSize * layout.piece.width) / artwork.scene.width

  const save = async () => {
    setBusy(true)
    setFailed(false)
    try {
      const name = fileName(caption, 'pdf')
      download(await createSheetPdf(artwork, sheet), name)
      notify(`Saved ${name}`)
      onClose()
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="sheet-title" onClose={onClose}>
      <h2 id="sheet-title" className={styles.title}>
        <LabelTape>Print sheet</LabelTape>
      </h2>
      <div className={styles.body}>
        <div className={styles.options}>
          <KeyGroup
            label="Layout"
            options={SHEET_LAYOUTS}
            value={sheet.layout}
            onChange={(value) => setSheet({ layout: value })}
          />
          <KeyGroup
            label="Width of each"
            options={STAMP_WIDTHS}
            value={sheet.width}
            onChange={(width) => setSheet({ width })}
          />
          {full && (
            <>
              <KeyGroup
                label="Page"
                options={PAGE_SIZES}
                value={sheet.page}
                onChange={(page) => setSheet({ page })}
              />
              <Rocker
                label="Cut marks"
                on={sheet.cutMarks}
                onChange={(on) => setSheet({ cutMarks: on })}
              />
            </>
          )}
          <p>
            {full ? `${count} on the page.` : 'One piece, with the page cut to its size.'} Test one
            with your phone before you cut.
          </p>
          {moduleMm < MIN_MODULE_MM && (
            <p className={styles.warning}>
              The dots will print very small. Choose a wider size or a coarser grid.
            </p>
          )}
        </div>
        <SheetPreview artwork={artwork} layout={layout} marks={full && sheet.cutMarks} />
      </div>
      {failed && (
        <p className={styles.warning} role="alert">
          The PDF could not be made. Check your connection and try again.
        </p>
      )}
      <div className={styles.actions}>
        <PushKey onClick={() => dialog.current?.close()}>Cancel</PushKey>
        <PushKey tone="hot" disabled={busy} onClick={() => void save()}>
          {busy ? 'Making PDF' : 'Save PDF'}
        </PushKey>
      </div>
    </dialog>
  )
}

interface SheetPreviewProps {
  artwork: Artwork
  layout: ReturnType<typeof layoutSheet>
  marks: boolean
}

function SheetPreview({ artwork, layout, marks }: SheetPreviewProps) {
  const { page, piece, positions } = layout
  const url = useMemo(
    () => renderToCanvas(artwork.scene, artwork.art, { scale: 0.75 }).toDataURL(),
    [artwork],
  )
  return (
    <svg
      className={styles.page}
      viewBox={`0 0 ${page.width} ${page.height}`}
      role="img"
      aria-label="Preview of the printed page"
    >
      <rect width={page.width} height={page.height} fill="#fff" />
      {positions.map(({ x, y }) => (
        <image key={`${x} ${y}`} href={url} x={x} y={y} width={piece.width} height={piece.height} />
      ))}
      {marks &&
        cutMarks(layout).map(({ from, to }, i) => (
          <line
            key={i}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="#777"
            strokeWidth="0.4"
          />
        ))}
    </svg>
  )
}
