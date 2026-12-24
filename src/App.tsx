import { useState } from 'react'
import styles from './App.module.css'
import { ArtPanel } from './components/machine/ArtPanel'
import { CrtScreen } from './components/machine/CrtScreen'
import { DotsPanel } from './components/machine/DotsPanel'
import { EditKeys } from './components/machine/EditKeys'
import { FramePanel } from './components/machine/FramePanel'
import { LinkPanel } from './components/machine/LinkPanel'
import { Marquee } from './components/machine/Marquee'
import { Notice } from './components/machine/Notice'
import { OutputBay } from './components/machine/OutputBay'
import { SheetDialog } from './components/machine/SheetDialog'
import { SignalMeter } from './components/machine/SignalMeter'
import { useArtwork } from './hooks/useArtwork'
import { useImageDrop } from './hooks/useImageDrop'
import { useScanCheck } from './hooks/useScanCheck'
import { useShortcuts } from './hooks/useShortcuts'
import { loadPicture } from './store/loadPicture'

export function App() {
  const result = useArtwork()
  const status = useScanCheck(result)
  const dropping = useImageDrop(loadPicture)
  const [sheetOpen, setSheetOpen] = useState(false)
  useShortcuts()

  const artwork = result.state === 'ready' ? result.artwork : null
  return (
    <div className={styles.machine}>
      <Marquee />
      <main className={styles.front}>
        <div className={styles.display}>
          <CrtScreen result={result} dropping={dropping} />
          <SignalMeter status={status} />
        </div>
        <div className={styles.edit}>
          <EditKeys />
          <div className={styles.grille} aria-hidden="true" />
        </div>
        <div className={styles.panels}>
          <LinkPanel tooLong={result.state === 'too-long'} />
          <ArtPanel />
          <DotsPanel />
          <FramePanel />
        </div>
        <OutputBay artwork={artwork} onSheet={() => setSheetOpen(true)} />
      </main>
      <p className={styles.plate}>
        Everything runs in this browser. Your pictures and links are never uploaded.
      </p>
      {sheetOpen && artwork && (
        <SheetDialog artwork={artwork} onClose={() => setSheetOpen(false)} />
      )}
      <Notice />
    </div>
  )
}
