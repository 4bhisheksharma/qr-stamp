import { FRAMES, PAPERS, TEXT_LIMITS } from '../../config/options'
import { useSetting, useStudio } from '../../store/studio'
import { GrowingField } from '../ui/GrowingField'
import { Segmented } from '../ui/Segmented'
import { Slider } from '../ui/Slider'
import { Swatches } from '../ui/Swatches'
import { TextField } from '../ui/TextField'
import { Toggle } from '../ui/Toggle'
import styles from './FrameSection.module.css'
import { Section } from './Section'
import type { SectionId } from '../../config/sections'

export function FrameSection({ active }: { active: SectionId }) {
  const frame = useSetting('frame')
  const paper = useSetting('paper')
  const watermark = useSetting('watermark')
  const { change } = useStudio.getState()
  return (
    <Section id="frame" active={active}>
      <Segmented
        label="Frame style"
        options={FRAMES}
        value={frame}
        onChange={(value) => change({ frame: value })}
      />
      <div className="split-row">
        <Swatches
          label="Paper"
          options={PAPERS}
          value={paper}
          onChange={(value) => change({ paper: value })}
        />
        {frame === 'stamp' && <Slider setting="perforation" />}
      </div>
      {frame !== 'bare' && (
        <div className={styles.texts}>
          <GrowingField setting="caption" label="Caption" maxLength={TEXT_LIMITS.caption} />
          <TextField
            setting="price"
            label="Price"
            placeholder="Optional"
            maxLength={TEXT_LIMITS.price}
          />
          <div className={styles.watermark}>
            <Toggle label="Watermark" on={watermark} onChange={(on) => change({ watermark: on })} />
          </div>
        </div>
      )}
    </Section>
  )
}
