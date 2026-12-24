import { useId, useRef } from 'react'
import { SAMPLES } from '../../config/options'
import type { NumericKey } from '../../config/settings'
import { getSampleArt } from '../../core/art/samples'
import { loadPicture } from '../../store/loadPicture'
import { useSetting, useStudio } from '../../store/studio'
import { Cartridge, EmptySlot } from '../controls/Cartridge'
import { Dial } from '../controls/Dial'
import { PushKey } from '../controls/PushKey'
import styles from './ArtPanel.module.css'
import { Panel } from './Panel'

const DIALS: NumericKey[] = ['zoom', 'panX', 'panY', 'brightness', 'contrast', 'saturation']

export function ArtPanel() {
  const art = useSetting('art')
  const uploadIndex = useSetting('uploadIndex')
  const upload = useStudio((state) => state.uploads[uploadIndex])
  const change = useStudio((state) => state.change)
  const filePicker = useRef<HTMLInputElement>(null)
  const name = useId()
  const openPicker = () => filePicker.current?.click()

  return (
    <Panel step={2} title="Picture">
      <div className={styles.slots} role="radiogroup" aria-label="Picture">
        {SAMPLES.map(({ value, label }) => (
          <Cartridge
            key={value}
            name={name}
            label={label}
            picture={getSampleArt(value)}
            selected={art === value}
            onSelect={() => change({ art: value })}
          />
        ))}
        {upload ? (
          <Cartridge
            name={name}
            label="Yours"
            picture={upload}
            selected={art === 'upload'}
            onSelect={() => change({ art: 'upload' })}
          />
        ) : (
          <EmptySlot onClick={openPicker} />
        )}
      </div>
      <div className={styles.load}>
        {upload && <PushKey onClick={openPicker}>Change picture</PushKey>}
        <span>You can also drop or paste a picture anywhere.</span>
      </div>
      <input
        ref={filePicker}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          void loadPicture(event.target.files?.[0])
          // Allows the same file to be chosen twice in a row.
          event.target.value = ''
        }}
      />
      <div className={styles.dials}>
        {DIALS.map((setting) => (
          <Dial key={setting} setting={setting} />
        ))}
      </div>
    </Panel>
  )
}
