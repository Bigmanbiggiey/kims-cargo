// Latin subsets only: English and Swahili need nothing else, and it keeps Thai, Devanagari and
// Latin Extended font files out of the build. Libre Franklin 500 and 900 are not used.
import '@fontsource/kanit/latin-600.css'
import '@fontsource/kanit/latin-700.css'
import '@fontsource/libre-franklin/latin-400.css'
import '@fontsource/libre-franklin/latin-600.css'
import '@fontsource/libre-franklin/latin-700.css'
import '@fontsource/libre-franklin/latin-800.css'
import '@fontsource/kalam/latin-400.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.tsx'

// Prerendered pages arrive with their content already in #root (scripts/prerender.mjs). The app renders
// fresh over it rather than hydrating, because the quote calendar and the footer year depend on today's
// date, which can differ from the build date; the markup is the same, so there is no visible change.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
