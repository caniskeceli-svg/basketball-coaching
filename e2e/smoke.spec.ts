import { expect, test } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

const ROUTES = ['', 'ogren', 'izle', 'senaryo', 'quiz', 'oyunlar', 'oyunlar/smac', 'gelisim', 'filmler', 'ozetler', 'sozluk', 'ayarlar', 'mac'];

test('mevcut ekranlar açılıyor, hata ve yatay taşma yok', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  for (const r of ROUTES) {
    await page.goto('./#/' + r);
    await expect(page.locator('h1').first(), r).toBeVisible();
    const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sw, `${r} yatay taşma`).toBeLessThanOrEqual(1);
  }
  expect(errs).toEqual([]);
});
