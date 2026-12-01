import { defineConfig, devices } from '@playwright/test';

/**
 * Tarayıcı testleri: üretim derlemesi `vite preview` ile sunulur.
 * Çalıştırma: `npm run build && npm run test:e2e`. CI'da aynı adımlar.
 * Ortamda önceden kurulu Chromium varsa (PW_CHROMIUM) onu kullanır.
 */
const executablePath = process.env.PW_CHROMIUM || undefined;

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173/basketball-coaching/',
    trace: 'off',
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/basketball-coaching/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'mobil', use: { ...devices['Pixel 5'] } },
    { name: 'masaustu', use: { viewport: { width: 1280, height: 860 } } },
  ],
});
