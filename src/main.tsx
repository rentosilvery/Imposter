import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Latin files only: everything here is downloaded before the game works offline, so keep it small.
import '@fontsource/big-shoulders-display/latin-800'
import '@fontsource/instrument-sans/latin-400'
import '@fontsource/instrument-sans/latin-600'
import '@fontsource/instrument-sans/latin-700'
import './styles.css'
import App from './App'
import { startOffline } from './offline'

startOffline()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
