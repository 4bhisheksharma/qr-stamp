import { FORMATS, SCALES } from '../../config/options'
import type { OutputFormat } from '../../config/settings'
import type { Artwork } from '../../core/export/artwork'
import { useExport } from '../../hooks/useExport'
import { useOutput } from '../../store/output'
import { Button } from '../ui/Button'
import { Segmented } from '../ui/Segmented'
import styles from './ExportBar.module.css'
import type { SectionId } from './sections'

const ACTIONS: Record<OutputFormat, string> = {
  png: 'Download',
  svg: 'Download',
  copy: 'Copy image',
  sheet: 'Set up print',
}

interface ExportBarProps {
  active: SectionId
  artwork: Artwork | null
  onPrint: () => void
}

export function ExportBar({ active, artwork, onPrint }: ExportBarProps) {
  const { format, scale, setFormat, setScale } = useOutput()
  const { run, busy } = useExport(artwork, onPrint)
  const usesScale = format === 'png' || format === 'copy'
  return (
    <div
      id="export"
      className={styles.bar}
      data-active={active === 'export'}
      role="group"
      aria-label="Export"
    >
      <Segmented label="Format" options={FORMATS} value={format} onChange={setFormat} />
      <Segmented
        label="Image size"
        options={SCALES}
        value={scale}
        onChange={setScale}
        disabled={!usesScale}
      />
      <Button
        variant="primary"
        className={styles.action}
        disabled={!artwork || busy}
        onClick={() => void run()}
      >
        {ACTIONS[format]}
      </Button>
    </div>
  )
}
