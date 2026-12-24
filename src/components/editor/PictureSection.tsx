import { useId, useRef } from 'react'
import { SAMPLES } from '../../config/options'
import type { NumericKey } from '../../config/settings'
import { getSampleArt } from '../../core/art/samples'
import { loadPicture, removePicture } from '../../store/pictures'
import { useSetting, useStudio } from '../../store/studio'
import { PictureTile, UploadTile } from '../ui/PictureTile'
import { Slider } from '../ui/Slider'
import styles from './PictureSection.module.css'
import { Section } from './Section'
import type { SectionId } from '../../config/sections'

const SLIDERS: NumericKey[] = ['zoom', 'panX', 'panY', 'brightness', 'contrast', 'saturation']
/** Past this many tiles, they get smaller and use two rows. */
const TILES_PER_ROW = 5

export function PictureSection({ active }: { active: SectionId }) {
  const art = useSetting('art')
  const uploads = useStudio((state) => state.uploads)
  const { change } = useStudio.getState()
  const filePicker = useRef<HTMLInputElement>(null)
  const name = useId()
  const tiles = 1 + uploads.length + SAMPLES.length

  return (
    <Section id="picture" active={active}>
      <div
        className={styles.tiles}
        data-crowded={tiles > TILES_PER_ROW}
        role="radiogroup"
        aria-label="Picture"
      >
        <UploadTile
          label={uploads.length ? 'New' : 'Upload'}
          onClick={() => filePicker.current?.click()}
        />
        {uploads.toReversed().map(({ id, picture }, index) => (
          <PictureTile
            key={id}
            name={name}
            label={`Your picture ${uploads.length - index}`}
            picture={picture}
            selected={art === id}
            onSelect={() => change({ art: id })}
            onRemove={() => removePicture(id)}
          />
        ))}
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
      <p className={styles.note}>Drop or paste one too. Saved only in this browser.</p>
      <div className="setting-list">
        {SLIDERS.map((setting) => (
          <Slider key={setting} setting={setting} />
        ))}
      </div>
    </Section>
  )
}
