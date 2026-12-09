import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './estilos/tokens.css'
import './estilos/global.css'
import App from './App.tsx'

// PWA (D9): registra o service worker do build. Com registerType 'autoUpdate', quando um deploy
// novo é detectado, a página recarrega sozinha na versão nova. No `npm run dev` não faz nada.
registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
