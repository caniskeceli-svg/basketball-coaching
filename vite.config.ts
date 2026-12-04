/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages bir proje sitesini /<repo-adı>/ altında yayınlar.
// Actions içinde GITHUB_REPOSITORY "sahip/repo" biçimindedir; yoksa repo adını kullan.
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'basketball-coaching';
const base = process.env.BASE_PATH ?? `/${repoName}/`;

export default defineConfig({
  base,
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (/\/node_modules\/(?:@supabase\/|iceberg-js\/)/.test(id)) return 'supabase-client';
          const academy = /\/src\/academy\/content\/(rookie|rising|allstar|pro|elite)\//.exec(id)?.[1];
          if (academy) return 'lessons-' + academy;
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: null, // PwaUpdateNotice düzenli kontrol yapar ve güncellemeyi kullanıcı başlatır.
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Basket Taktik',
        short_name: 'Basket Taktik',
        description: '8 yaş çocuklar için kuşbakışı basketbol taktik uygulaması',
        lang: 'tr',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#f97316',
        background_color: '#fff7ed',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/supabase-client-*.js'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
