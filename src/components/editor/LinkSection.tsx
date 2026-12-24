import { DETAILS } from '../../config/options'
import { useSetting, useStudio } from '../../store/studio'
import { Segmented } from '../ui/Segmented'
import { GrowingField } from '../ui/GrowingField'
import { Section } from './Section'
import type { SectionId } from '../../config/sections'

export function LinkSection({ active, tooLong }: { active: SectionId; tooLong: boolean }) {
  const detail = useSetting('detail')
  const { change } = useStudio.getState()
  return (
    <Section id="link" active={active}>
      <GrowingField
        setting="text"
        label="Web address or text"
        inputMode="url"
        placeholder="https://"
        error={tooLong ? 'This is too long for one code. Shorten it.' : undefined}
      />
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
