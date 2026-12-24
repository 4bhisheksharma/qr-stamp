import { useId, useRef } from 'react'
import { SAMPLES } from '../../config/options'
import type { NumericKey } from '../../config/settings'
import { getSampleArt } from '../../core/art/samples'
import { loadPicture } from '../../store/loadPicture'
import { useSetting, useStudio } from '../../store/studio'
import { PictureTile, UploadTile } from '../ui/PictureTile'
import { Slider } from '../ui/Slider'
import styles from './PictureSection.module.css'
import { Section } from './Section'
import type { SectionId } from './sections'

const SLIDERS: NumericKey[] = ['zoom', 'panX', 'panY', 'brightness', 'contrast', 'saturation']

export function PictureSection({ active }: { active: SectionId }) {
  const art = useSetting('art')
  const uploadIndex = useSetting('uploadIndex')
  const upload = useStudio((state) => state.uploads[uploadIndex])
  const { change } = useStudio.getState()
  const filePicker = useRef<HTMLInputElement>(null)
  const name = useId()

  return (
    <Section id="picture" active={active}>
      <div className={styles.tiles} role="radiogroup" aria-label="Picture">
        <UploadTile
          label={upload ? 'Replace' : 'Upload'}
          onClick={() => filePicker.current?.click()}
        />
        {upload && (
          <PictureTile
            name={name}
            label="Your picture"
            picture={upload}
            selected={art === 'upload'}
            onSelect={() => change({ art: 'upload' })}
          />
        )}
        {SAMPLES.map(({ value, label }) => (
          <PictureTile
            key={value}
            name={name}
            label={label}
            picture={getSampleArt(value)}
            selected={art === value}
            onSelect={() => change({ art: value })}
          />
        ))}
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
      <p className={styles.note}>Drop or paste one too. It never leaves your device.</p>
      <div className="setting-list">
        {SLIDERS.map((setting) => (
          <Slider key={setting} setting={setting} />
        ))}
      </div>
    </Section>
  )
}
