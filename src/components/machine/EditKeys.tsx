import { useStudio } from '../../store/studio'
import { PushKey } from '../controls/PushKey'
import styles from './EditKeys.module.css'

export function EditKeys() {
  const canUndo = useStudio((state) => state.history.past.length > 0)
  const canRedo = useStudio((state) => state.history.future.length > 0)
  const { undo, redo, randomize, startOver } = useStudio.getState()
  return (
    <div className={styles.keys}>
      <PushKey onClick={undo} disabled={!canUndo}>
        Undo
      </PushKey>
      <PushKey onClick={redo} disabled={!canRedo}>
        Redo
      </PushKey>
      <PushKey tone="hot" onClick={randomize}>
        Surprise me
      </PushKey>
      <PushKey onClick={startOver}>Start over</PushKey>
    </div>
  )
}
