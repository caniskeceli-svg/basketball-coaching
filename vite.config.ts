/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages bir proje sitesini /<repo-adı>/ altında yayınlar.
// Actions içinde GITHUB_REPOSITORY "sahip/repo" biçimindedir; yoksa repo adını kullan.
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'basketball-coaching';
const base = process.env.BASE_PATH ?? `/${repoName}/`;

export default defineConfig({
  base,
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
