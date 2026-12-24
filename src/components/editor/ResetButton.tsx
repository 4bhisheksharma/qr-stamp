import { sectionInfo, type SectionId } from '../../config/sections'
import { DEFAULT_SETTINGS } from '../../config/settings'
import { useStudio } from '../../store/studio'
import { Button } from '../ui/Button'
import { ResetIcon } from '../ui/icons'

interface ResetButtonProps {
  section: SectionId
  /** Shows only the icon, for tight spaces. */
  iconOnly?: boolean
}

/** Puts one section back to its defaults. Undo brings the changes back. */
export function ResetButton({ section, iconOnly = false }: ResetButtonProps) {
  const { label, settings } = sectionInfo(section)
  const changed = useStudio(({ history }) =>
    settings.some((key) => history.present[key] !== DEFAULT_SETTINGS[key]),
  )
  const name = `Reset ${label.toLowerCase()}`
  return (
    <Button
      size={iconOnly ? 'regular' : 'small'}
      iconMotion="spin"
      disabled={!changed}
      aria-label={name}
      title={name}
      onClick={() => useStudio.getState().resetSettings(settings)}
    >
      {iconOnly ? <ResetIcon /> : 'Reset'}
    </Button>
  )
}
