import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// ใช้ './' เพื่อให้โฮสต์บน GitHub Pages ได้ทั้ง root domain และ subpath (/repo-name/) โดยไม่ต้องแก้ base ทุกครั้ง
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        id: './',
        name: 'ระบบทดสอบวัดผลการเรียนออนไลน์ (นักเรียน)',
        short_name: 'ห้องสอบ O-NET',
        description: 'แอปสำหรับนักเรียนเข้าทำแบบทดสอบวัดผลการเรียนออนไลน์ โรงเรียนแม่ต๋ำตาดควันวิทยาคม',
        theme_color: '#0f2a55',
        background_color: '#f1f5f9',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        scope: './',
        lang: 'th',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: 'index.html',
      },
    }),
  ],
});
