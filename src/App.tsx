import { useState } from 'react'
import styles from './App.module.css'
import { DotsSection } from './components/editor/DotsSection'
import { ExportBar } from './components/editor/ExportBar'
import { FrameSection } from './components/editor/FrameSection'
import { Header } from './components/editor/Header'
import { LinkSection } from './components/editor/LinkSection'
import { Notice } from './components/editor/Notice'
import { PictureSection } from './components/editor/PictureSection'
import type { SectionId } from './components/editor/sections'
import { SectionTabs } from './components/editor/SectionTabs'
import { SheetDialog } from './components/editor/SheetDialog'
import { Stage } from './components/editor/Stage'
import { useArtwork } from './hooks/useArtwork'
import { useImageDrop } from './hooks/useImageDrop'
import { useScanCheck } from './hooks/useScanCheck'
import { useShortcuts } from './hooks/useShortcuts'
import { loadPicture } from './store/loadPicture'

export function App() {
  const result = useArtwork()
  const status = useScanCheck(result)
  const dropping = useImageDrop(loadPicture)
  const [active, setActive] = useState<SectionId>('link')
  const [printing, setPrinting] = useState(false)
  useShortcuts()

  const artwork = result.state === 'ready' ? result.artwork : null
  return (
    <div className={styles.app}>
      <Header />
      <main className={styles.workspace}>
        <div className={styles.tabs}>
          <SectionTabs active={active} onSelect={setActive} />
        </div>
        <div className={styles.left}>
          <LinkSection active={active} tooLong={result.state === 'too-long'} />
          <PictureSection active={active} />
        </div>
        <div className={styles.stage}>
          <Stage result={result} status={status} dropping={dropping} />
        </div>
        <div className={styles.right}>
          <DotsSection active={active} />
          <FrameSection active={active} />
        </div>
        <div className={styles.export}>
          <ExportBar active={active} artwork={artwork} onPrint={() => setPrinting(true)} />
        </div>
      </main>
      {printing && artwork && <SheetDialog artwork={artwork} onClose={() => setPrinting(false)} />}
      <Notice />
    </div>
  )
}
