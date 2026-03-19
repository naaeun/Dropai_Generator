import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SettingsProvider } from './contexts/SettingsContext';
import { MediaProvider } from './contexts/MediaContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <MediaProvider>
        <App />
      </MediaProvider>
    </SettingsProvider>
  </StrictMode>,
)
