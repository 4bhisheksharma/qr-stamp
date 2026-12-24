import { BRAND } from '../../config/brand'
import { useStudio } from '../../store/studio'
import { Button } from '../ui/Button'
import { RedoIcon, ResetIcon, ShuffleIcon, UndoIcon } from '../ui/icons'
import styles from './Header.module.css'

export function Header() {
  const canUndo = useStudio((state) => state.history.past.length > 0)
  const canRedo = useStudio((state) => state.history.future.length > 0)
  const { undo, redo, randomize, startOver } = useStudio.getState()
  return (
    <header className={styles.header}>
      <img src="/favicon.svg" alt="" width="26" height="26" />
      <h1 className={styles.name}>{BRAND.name}</h1>
      <Button variant="quiet" onClick={undo} disabled={!canUndo} aria-label="Undo" title="Undo">
        <UndoIcon />
      </Button>
      <Button variant="quiet" onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo">
        <RedoIcon />
      </Button>
      <Button variant="quiet" onClick={startOver} aria-label="Start over" title="Start over">
        <ResetIcon />
      </Button>
      <Button onClick={randomize}>
        <ShuffleIcon />
        Shuffle
      </Button>
    </header>
  )
}
