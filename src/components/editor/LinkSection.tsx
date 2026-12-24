import { DETAILS } from '../../config/options'
import { usePicturePicker } from '../../hooks/usePicturePicker'
import { readLink } from '../../store/readLink'
import { useSetting, useStudio } from '../../store/studio'
import { Button } from '../ui/Button'
import { QrIcon } from '../ui/icons'
import { Segmented } from '../ui/Segmented'
import { GrowingField } from '../ui/GrowingField'
import { Section } from './Section'
import type { SectionId } from '../../config/sections'

export function LinkSection({ active, tooLong }: { active: SectionId; tooLong: boolean }) {
  const detail = useSetting('detail')
  const { change } = useStudio.getState()
  const { picker, open } = usePicturePicker(readLink)
  return (
    <Section id="link" active={active}>
      <GrowingField
        setting="text"
        label="Web address or text"
        inputMode="url"
        placeholder="https://"
        action={
          <Button size="small" onClick={open} title="Copy the text from a picture of a QR code">
            <QrIcon />
            Read QR
          </Button>
        }
        error={tooLong ? 'This is too long for one code. Shorten it.' : undefined}
      />
      {picker}
      <Segmented
        label="Code detail"
        showLabel
        options={DETAILS}
        value={detail}
        onChange={(value) => change({ detail: value })}
      />
    </Section>
  )
}
