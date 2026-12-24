import { FRAMES, PAPERS, TEXT_LIMITS } from '../../config/options'
import { useSetting, useStudio } from '../../store/studio'
import { CapSwatch } from '../controls/CapSwatch'
import { Dial } from '../controls/Dial'
import { KeyGroup } from '../controls/KeyGroup'
import { TextSlot } from '../controls/TextSlot'
import styles from './FramePanel.module.css'
import { Panel } from './Panel'

export function FramePanel() {
  const frame = useSetting('frame')
  const paper = useSetting('paper')
  const change = useStudio((state) => state.change)
  return (
    <Panel step={4} title="Frame" wide>
      <div className={styles.row}>
        <div className={styles.column}>
          <KeyGroup
            label="Style"
            options={FRAMES}
            value={frame}
            onChange={(value) => change({ frame: value })}
          />
          <CapSwatch
            label="Paper"
            options={PAPERS}
            value={paper}
            onChange={(value) => change({ paper: value })}
          />
        </div>
        {frame !== 'bare' && (
          <div className={styles.column}>
            <TextSlot setting="caption" label="Caption" maxLength={TEXT_LIMITS.caption} />
            <TextSlot setting="price" label="Price" maxLength={TEXT_LIMITS.price} />
          </div>
        )}
        {frame === 'stamp' && <Dial setting="perforation" />}
      </div>
    </Panel>
  )
}
