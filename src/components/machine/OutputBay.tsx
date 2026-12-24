import { FORMATS, SCALES } from '../../config/options'
import type { OutputFormat } from '../../config/settings'
import type { Artwork } from '../../core/export/artwork'
import { usePrinter } from '../../hooks/usePrinter'
import { useOutput } from '../../store/output'
import { KeyGroup } from '../controls/KeyGroup'
import { LabelTape } from '../controls/LabelTape'
import { Lever } from '../controls/Lever'
import styles from './OutputBay.module.css'

const ACTIONS: Record<OutputFormat, { lever: string; about: string }> = {
  png: { lever: 'Save PNG', about: 'A picture for posts, messages and slides.' },
  svg: { lever: 'Save SVG', about: 'Sharp at any size, for design apps.' },
  copy: { lever: 'Copy picture', about: 'Goes to your clipboard, ready to paste.' },
  sheet: { lever: 'Set up sheet', about: 'A PDF page of copies to print and cut out.' },
}

interface OutputBayProps {
  artwork: Artwork | null
  onSheet: () => void
}

export function OutputBay({ artwork, onSheet }: OutputBayProps) {
  const { format, scale, setFormat, setScale } = useOutput()
  const { print, slip, busy } = usePrinter(artwork, onSheet)
  const { lever, about } = ACTIONS[format]
  const usesScale = format === 'png' || format === 'copy'

  return (
    <section className={styles.bay} aria-label="Output">
      <div className={styles.keypad}>
        <h2 className={styles.heading}>
          <LabelTape>Output</LabelTape>
        </h2>
        <KeyGroup label="Format" options={FORMATS} value={format} onChange={setFormat} />
        <KeyGroup
          label="Picture size"
          options={SCALES}
          value={scale}
          onChange={setScale}
          disabled={!usesScale}
        />
        <p className={styles.about}>{about}</p>
      </div>
      <div className={styles.chute} aria-hidden="true">
        <div className={styles.slot} />
        <div className={styles.tray}>
          {slip ? (
            <img key={slip.id} className={styles.slip} src={slip.url} alt="" />
          ) : (
            <p className={styles.collect}>Collect here</p>
          )}
        </div>
      </div>
      <Lever action={lever} disabled={!artwork || busy} onPull={() => void print()} />
    </section>
  )
}
