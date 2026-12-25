import { useState } from 'react'
import styles from './App.module.css'
import { ClosedTestDialog } from './components/editor/ClosedTestDialog'
import { Credit } from './components/editor/Credit'
import { DotsSection } from './components/editor/DotsSection'
import { FrameSection } from './components/editor/FrameSection'
import { Header } from './components/editor/Header'
import { LinkSection } from './components/editor/LinkSection'
import { Notice } from './components/editor/Notice'
import { PictureSection } from './components/editor/PictureSection'
import { PrintBay } from './components/editor/PrintBay'
import type { SectionId } from './config/sections'
import { SectionTabs } from './components/editor/SectionTabs'
import { SheetDialog } from './components/editor/SheetDialog'
import { Stage } from './components/editor/Stage'
import { Tour } from './components/editor/Tour'
import { sheetJob } from './core/export/printJob'
import { useArtwork } from './hooks/useArtwork'
import { useControlSounds } from './hooks/useControlSounds'
import { useImageDrop } from './hooks/useImageDrop'
import { usePrinter } from './hooks/usePrinter'
import { useScanCheck } from './hooks/useScanCheck'
import { useShortcuts } from './hooks/useShortcuts'
import { loadPicture } from './store/pictures'
import { useOutput } from './store/output'
import { useSetting } from './store/studio'

export function App() {
  const result = useArtwork()
  const status = useScanCheck(result)
  const dropping = useImageDrop(loadPicture)
  const [active, setActive] = useState<SectionId>('link')
  const [settingUpSheet, setSettingUpSheet] = useState(false)
  const [touring, setTouring] = useState(false)
  const [joiningTest, setJoiningTest] = useState(false)
  const printer = usePrinter()
  const sheet = useOutput((state) => state.sheet)
  const caption = useSetting('caption')
  useShortcuts()
  useControlSounds()

  const artwork = result.state === 'ready' ? result.artwork : null
  return (
    <div className={styles.app}>
      <Header onHelp={() => setTouring(true)} onJoinTest={() => setJoiningTest(true)} />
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
        <div className={styles.print}>
          <PrintBay
            active={active}
            artwork={artwork}
            printer={printer}
            onSetUpSheet={() => setSettingUpSheet(true)}
          />
        </div>
      </main>
      <Credit onJoinTest={() => setJoiningTest(true)} />
      {settingUpSheet && artwork && (
        <SheetDialog
          artwork={artwork}
          onPrint={() => void printer.print(sheetJob(artwork, sheet, caption))}
          onClose={() => setSettingUpSheet(false)}
        />
      )}
      {joiningTest && <ClosedTestDialog onClose={() => setJoiningTest(false)} />}
      {touring && <Tour onShowSection={setActive} onClose={() => setTouring(false)} />}
      <Notice />
    </div>
  )
}
