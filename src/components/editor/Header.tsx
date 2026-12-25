import { BRAND } from '../../config/brand'
import { CLOSED_TEST } from '../../config/closedTest'
import { useOutput } from '../../store/output'
import { useStudio } from '../../store/studio'
import { Button } from '../ui/Button'
import {
  HelpIcon,
  PhoneIcon,
  RedoIcon,
  ResetIcon,
  ShuffleIcon,
  SoundOffIcon,
  SoundOnIcon,
  UndoIcon,
} from '../ui/icons'
import styles from './Header.module.css'

interface HeaderProps {
  onHelp: () => void
  onJoinTest: () => void
}

export function Header({ onHelp, onJoinTest }: HeaderProps) {
  const canUndo = useStudio((state) => state.history.past.length > 0)
  const canRedo = useStudio((state) => state.history.future.length > 0)
  const { undo, redo, randomize, startOver } = useStudio.getState()
  const { sound, toggleSound } = useOutput()
  const soundLabel = sound ? 'Turn sound off' : 'Turn sound on'
  return (
    <header className={styles.header}>
      <img src="/favicon.svg" alt="" width="26" height="26" />
      <h1 className={styles.name}>{BRAND.name}</h1>
      <Button
        className={styles.join}
        onClick={onJoinTest}
        aria-label={CLOSED_TEST.action}
        title="Help test the Android app"
      >
        <PhoneIcon />
        <span className={styles.joinText}>{CLOSED_TEST.action}</span>
      </Button>
      <Button onClick={onHelp} aria-label="How to use" title="How to use">
        <HelpIcon />
      </Button>
      <Button onClick={toggleSound} aria-label={soundLabel} title={soundLabel}>
        {sound ? <SoundOnIcon /> : <SoundOffIcon />}
      </Button>
      <Button iconMotion="back" onClick={undo} disabled={!canUndo} aria-label="Undo" title="Undo">
        <UndoIcon />
      </Button>
      <Button
        iconMotion="forward"
        onClick={redo}
        disabled={!canRedo}
        aria-label="Redo"
        title="Redo"
      >
        <RedoIcon />
      </Button>
      <Button
        iconMotion="spin"
        onClick={startOver}
        aria-label="Reset all"
        title="Reset all, but keep the link"
      >
        <ResetIcon />
        <span className={styles.text}>Reset all</span>
      </Button>
      <Button
        iconMotion="shake"
        data-sound="shuffle"
        variant="primary"
        onClick={randomize}
        aria-label="Shuffle"
        title="Shuffle the look"
      >
        <ShuffleIcon />
        <span className={styles.text}>Shuffle</span>
      </Button>
    </header>
  )
}
