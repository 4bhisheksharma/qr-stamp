import { INKS, SHAPES } from '../../config/options'
import { useSetting, useStudio } from '../../store/studio'
import { CapSwatch } from '../controls/CapSwatch'
import { Dial } from '../controls/Dial'
import { KeyGroup } from '../controls/KeyGroup'
import { Rocker } from '../controls/Rocker'
import styles from './DotsPanel.module.css'
import { Panel } from './Panel'

export function DotsPanel() {
  const shape = useSetting('shape')
  const ink = useSetting('ink')
  const spotlight = useSetting('spotlight')
  const change = useStudio((state) => state.change)
  return (
    <Panel step={3} title="Dots">
      <KeyGroup
        label="Shape"
        options={SHAPES}
        value={shape}
        onChange={(value) => change({ shape: value })}
      />
      <div className={styles.row}>
        <CapSwatch
          label="Ink"
          options={INKS}
          value={ink}
          onChange={(value) => change({ ink: value })}
        />
      </div>
      <div className={styles.pair}>
        <Dial setting="dotSize" />
        <Dial setting="minDot" />
      </div>
      <Rocker
        label="Spotlight the middle"
        on={spotlight}
        onChange={(on) => change({ spotlight: on })}
      />
      {spotlight && (
        <div className={styles.dials}>
          <Dial setting="spotWidth" />
          <Dial setting="spotHeight" />
          <Dial setting="spotDots" />
        </div>
      )}
    </Panel>
  )
}
