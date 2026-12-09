import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import svgr from 'vite-plugin-svgr'

// HTTPS de desenvolvimento só em `npm run dev -- --host`: o celular abre o site pela rede local,
// e GPS e câmera exigem HTTPS. Sem --host, o dev fica em http://localhost, que o navegador já
// trata como seguro. O certificado é autoassinado: o celular mostra um aviso, que pode ser aceito.
const devComHost = process.argv.some((arg) => arg === '--host' || arg.startsWith('--host='))

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => {
  const emDev = command === 'serve' && !isPreview

  return {
    plugins: [
      react(),
      // Ícones de src/assets/icones como componentes: import IconeMapa from './map.svg?react'.
      // icon: true deixa o SVG com 1em; o tamanho vem do font-size ou de width/height.
      svgr({ svgrOptions: { icon: true } }),
      emDev && devComHost && basicSsl(),
      // PWA (D9 do design): ícone e tela cheia, sem modo offline (RNF03).
      // O service worker só existe no build; o registro fica em src/main.tsx.
      VitePWA({
        // Deploy novo: o service worker novo assume e a página recarrega sozinha.
        registerType: 'autoUpdate',
        manifest: {
          name: 'RecGO',
          short_name: 'RecGO',
          description:
            'Explore os monumentos de Recife e Olinda, leia as histórias e colecione selos.',
          lang: 'pt-BR',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          background_color: '#F5EFE0', // --areia
          theme_color: '#D25316', // --terracota
          icons: [
            { src: 'pwa/icone-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa/icone-512.png', sizes: '512x512', type: 'image/png' },
            {
              src: 'pwa/icone-mascaravel-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          // Só arquivos do site. Não há runtimeCaching: as chamadas à API (VITE_API_URL) e os
          // tiles do OpenFreeMap nunca passam pelo cache do service worker.
          globPatterns: ['**/*.{js,css,html,svg,png,jpg,webp,json,woff2}'],
          // Fotos e selos ficam fora do precache: seriam cerca de 5 MB baixados na primeira
          // visita, pelos dados móveis. Eles vêm da rede quando a tela precisa (cache do navegador).
          globIgnores: ['monumentos/**', 'selos/**'],
          // Abrir um link direto (/mapa) ou recarregar numa rota usa o index.html do site.
          // Não é página offline: sem internet, o app mostra a faixa "Sem conexão".
          navigateFallback: 'index.html',
          cleanupOutdatedCaches: true,
        },
      }),
    ],
    // Só no npm run dev: /api vai para o servidor local (python backend/servidor_sqlite.py).
    // O celular abre o site pela rede local (https://IP-do-PC:5173) e fala com a API pela mesma
    // origem do site, sem CORS e sem misturar HTTPS com HTTP. O build usa VITE_API_URL (src/api.ts).
    server: emDev
      ? {
          proxy: {
            '/api': {
              target: 'http://127.0.0.1:8000',
              changeOrigin: true,
              rewrite: (caminho: string) => caminho.replace(/^\/api/, ''),
            },
          },
        }
      : undefined,
  }
})
