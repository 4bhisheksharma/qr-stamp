import { useMemo, useRef } from 'react'
import { PAGE_SIZES, SHEET_LAYOUTS, STAMP_WIDTHS } from '../../config/options'
import type { Artwork } from '../../core/export/artwork'
import { layoutSheet, MIN_MODULE_MM } from '../../core/export/sheetLayout'
import { renderSheet } from '../../core/export/sheetPreview'
import { useOutput } from '../../store/output'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { Segmented } from '../ui/Segmented'
import { Toggle } from '../ui/Toggle'
import styles from './SheetDialog.module.css'

interface SheetDialogProps {
  artwork: Artwork
  onPrint: () => void
  onClose: () => void
}

/** Settings for a page of copies. Printing it feeds the page out of the slot like any other job. */
export function SheetDialog({ artwork, onPrint, onClose }: SheetDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { sheet, setSheet } = useOutput()
  const full = sheet.layout === 'full'

  const layout = useMemo(() => layoutSheet(sheet, artwork.scene), [sheet, artwork])
  const preview = useMemo(
    () => renderSheet(artwork, layout, sheet).toDataURL(),
    [artwork, layout, sheet],
  )
  const moduleMm = (artwork.moduleSize * layout.piece.width) / artwork.scene.width

  return (
    <Dialog
      ref={dialog}
      title="Set up your sheet"
      onClose={onClose}
      actions={
        <>
          <Button onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button
            variant="primary"
            onClick={() => {
              dialog.current?.close()
              onPrint()
            }}
          >
            Print sheet
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <div className={styles.options}>
          <Segmented
            showLabel
            label="Layout"
            options={SHEET_LAYOUTS}
            value={sheet.layout}
            onChange={(value) => setSheet({ layout: value })}
          />
          <Segmented
            showLabel
            label="Width of each"
            options={STAMP_WIDTHS}
            value={sheet.width}
            onChange={(width) => setSheet({ width })}
          />
          {full && (
            <>
              <Segmented
                showLabel
                label="Page"
                options={PAGE_SIZES}
                value={sheet.page}
                onChange={(page) => setSheet({ page })}
              />
              <Toggle
                label="Cut marks"
                on={sheet.cutMarks}
                onChange={(on) => setSheet({ cutMarks: on })}
              />
            </>
          )}
          <p>
            {full
              ? `${layout.positions.length} on the page.`
              : 'One piece, with the page cut to its size.'}{' '}
            Test one with your phone before you cut.
          </p>
          {moduleMm < MIN_MODULE_MM && (
            <p className={styles.warning}>
              The dots will print very small. Choose a wider size or a coarser code.
            </p>
          )}
        </div>
        <img className={styles.page} src={preview} alt="Preview of the printed page" />
      </div>
    </Dialog>
  )
}
