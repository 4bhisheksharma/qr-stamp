import { INKS, SHAPES } from '../../config/options'
import type { DotShape } from '../../config/settings'
import { useSetting, useStudio } from '../../store/studio'
import { Segmented } from '../ui/Segmented'
import { Slider } from '../ui/Slider'
import { Swatches } from '../ui/Swatches'
import { Toggle } from '../ui/Toggle'
import { Section } from './Section'
import type { SectionId } from '../../config/sections'

const SHAPE_PATHS: Record<DotShape, string> = {
  circle: 'M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14Z',
  square: 'M6 4h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  diamond: 'M10 2 18 10 10 18 2 10Z',
  spark: 'M10 1Q12.2 7.8 19 10Q12.2 12.2 10 19Q7.8 12.2 1 10Q7.8 7.8 10 1Z',
}

const renderShape = (shape: DotShape) => (
  <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d={SHAPE_PATHS[shape]} />
  </svg>
)

export function DotsSection({ active }: { active: SectionId }) {
  const shape = useSetting('shape')
  const ink = useSetting('ink')
  const spotlight = useSetting('spotlight')
  const { change } = useStudio.getState()
  return (
    <Section id="dots" active={active}>
      <div className="split-row">
        <Segmented
          label="Dot shape"
          options={SHAPES}
          value={shape}
          onChange={(value) => change({ shape: value })}
          renderOption={renderShape}
        />
        <Swatches
          label="Ink"
          options={INKS}
          value={ink}
          onChange={(value) => change({ ink: value })}
        />
      </div>
      <div className="setting-list">
        <Slider setting="dotSize" />
        <Slider setting="minDot" />
        <Toggle
          label="Spotlight the centre"
          on={spotlight}
          onChange={(on) => change({ spotlight: on })}
        />
        {spotlight && (
          <>
            <Slider setting="spotSize" />
            <Slider setting="spotDots" />
          </>
        )}
      </div>
    </Section>
  )
}
