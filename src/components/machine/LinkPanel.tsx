import { DETAILS } from '../../config/options'
import { useSetting, useStudio } from '../../store/studio'
import { KeyGroup } from '../controls/KeyGroup'
import { TextSlot } from '../controls/TextSlot'
import styles from './LinkPanel.module.css'
import { Panel } from './Panel'

export function LinkPanel({ tooLong }: { tooLong: boolean }) {
  const detail = useSetting('detail')
  const change = useStudio((state) => state.change)
  return (
    <Panel step={1} title="Link" wide>
      <div className={styles.row}>
        <TextSlot
          setting="text"
          label="Link or text"
          inputMode="url"
          placeholder="https://"
          invalid={tooLong}
          hint={
            tooLong
              ? 'That is too much text for one code. Shorten it.'
              : 'Shorter text makes bigger dots that scan more easily.'
          }
        />
        <KeyGroup
          label="Grid detail"
          options={DETAILS}
          value={detail}
          onChange={(value) => change({ detail: value })}
        />
      </div>
    </Panel>
  )
}
