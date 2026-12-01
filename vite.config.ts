import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import pkg from './package.json'

export default defineConfig({
  // Versão exibida no app vem do package.json (atualize lá a cada release)
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    react(),
    tailwindcss(),
    // App instalável: manifesto + service worker que guarda o app para abrir sem internet
    VitePWA({
      registerType: 'prompt', // avisa quando há versão nova em vez de recarregar no meio do uso
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'logo.svg'],
      manifest: {
        name: 'FinanceFlow',
        short_name: 'FinanceFlow',
        description: 'Controle de receitas, despesas e metas financeiras',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#020e0f',
        theme_color: '#020e0f',
        categories: ['finance', 'productivity'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: '/index.html',
        // O login do Firebase (/__/auth/...) precisa sempre ir à rede
        navigateFallbackDenylist: [/^\/__\//],
        runtimeCaching: [
          {
            // Cotações do conversor: usa a rede, e a última cotação quando estiver offline
            urlPattern: /^https:\/\/api\.frankfurter\.(app|dev)\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'cotacoes',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
