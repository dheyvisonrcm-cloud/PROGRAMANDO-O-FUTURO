import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Ícones de src/assets/icones como componentes: import IconeMapa from './map.svg?react'.
    // icon: true deixa o SVG com 1em; o tamanho vem do font-size ou de width/height.
    svgr({ svgrOptions: { icon: true } }),
  ],
})
