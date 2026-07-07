import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // 本文データのチャンク（js）と画像も precache して通勤中などオフラインでも読めるようにする
      workbox: {
        globPatterns: ['**/*.{js,css,html,webp,png,svg,ico}'],
        navigateFallback: 'index.html'
      },
      manifest: {
        name: 'Book City - Library',
        short_name: 'Book City',
        description: '文学作品の感想と本文リーダー',
        lang: 'ja',
        start_url: '.',
        display: 'standalone',
        background_color: '#f5f0e8',
        theme_color: '#B8860B',
        icons: [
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
