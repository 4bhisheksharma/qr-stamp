import '@fontsource/b612-mono/latin-400.css'
import '@fontsource/b612-mono/latin-700.css'
import '@fontsource/chango/latin-400.css'
import '@fontsource/vt323/latin-400.css'
import './styles/global.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { restorePictures } from './store/pictures'
import { applyPaperTexture } from './styles/paper'

applyPaperTexture()
void restorePictures()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
