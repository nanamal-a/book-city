import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // 登録は main.tsx で、画面が出そろってから行う
      injectRegister: null,
      // 画面は precache する。本文と背表紙は作品が増えるほど重くなるので、開いた本・棚で見えた本だけを保存する
      workbox: {
        globPatterns: ['**/*.{js,css,html,webp,png,svg,ico,woff2}'],
        globIgnores: ['**/*Story-*.js', 'images/spines/[!_]*'],
        navigateFallback: 'index.html',
        // 一度使ったフォントと本文はオフラインでも使えるようにする
        runtimeCaching: [
          {
            urlPattern: /\/images\/spines\/[^_][^/]*\.webp$/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'spines', expiration: { maxEntries: 400 } }
          },
          {
            urlPattern: /\/assets\/\w+Story-[\w-]+\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'stories',
              expiration: { maxEntries: 200 },
              plugins: [
                {
                  // デプロイで消えた古いファイルには index.html が返るので、それは保存しない
                  cacheWillUpdate: async ({ response }) =>
                    response.ok && /javascript/.test(response.headers.get('content-type') ?? '') ? response : null
                }
              ]
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\//,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-css' }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-files',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] }
            }
          }
        ]
      },
      manifest: {
        name: 'Book City - Library',
        short_name: 'Book City',
        description: '名作の現代語訳と感想',
        lang: 'ja',
        start_url: '.',
        display: 'standalone',
        background_color: '#f5f0e8',
        theme_color: '#B8860B',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'favicon.webp',
            sizes: '500x500',
            type: 'image/webp',
            purpose: 'any'
          }
        ]
      }
    })
  ],
  build: {
    outDir: 'dist',
  },
})
