import { expect, test } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

test('yetenek kartı: veli kilidi, değerlendirme, kart ve gelişim planı', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/');
  await page.getByRole('link', { name: /Yetenek Kartı/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Yetenek Kartı' })).toBeVisible();
  await page.getByRole('link', { name: 'İlk değerlendirmeyi yap' }).click();

  // Veli kilidi: PIN oluştur.
  await page.getByLabel('PIN', { exact: true }).fill('4826');
  await page.getByLabel('PIN tekrar').fill('4827');
  await page.getByRole('button', { name: "PIN'i kaydet" }).click();
  await expect(page.getByRole('alert')).toHaveText('PIN\'ler aynı değil.');
  await page.getByLabel('PIN tekrar').fill('4826');
  await page.getByRole('button', { name: "PIN'i kaydet" }).click();

  // Değerlendirme: üç beceriye puan, bir odak hedefi.
  await expect(page.getByRole('heading', { level: 1, name: 'Değerlendirme' })).toBeVisible();
  const rate = async (skill: string, value: number) => {
    const row = page.locator(`.sk-field[data-skill="${skill}"]`);
    await row.getByRole('button', { name: 'Puan ver' }).click();
    await row.getByRole('slider').fill(String(value));
  };
  await rate('layup', 72);
  await rate('freeThrow', 38);
  await rate('passing', 61);
  await page.locator('.sk-field[data-skill="layup"]').getByRole('button', { name: 'Artır' }).click();
  await page.locator('.sk-goals').getByRole('button', { name: 'Serbest atış' }).click();
  await expect(page.locator('.sk-goals').getByRole('button', { name: 'Serbest atış' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Değerlendirmeyi kaydet' }).click();

  // Kart.
  await expect(page.getByRole('heading', { level: 1, name: 'Yetenek Kartı' })).toBeVisible();
  await expect(page.locator('.sk-ovr b')).toHaveText('57');
  await expect(page.locator('.sk-group li', { hasText: 'Turnike' }).locator('.sk-val')).toHaveText('73');
  const plan = page.locator('.sk-plan');
  await expect(plan.getByRole('heading', { level: 3 })).toHaveCount(1);
  await expect(plan.getByRole('heading', { level: 3 })).toContainText('Serbest atış');
  await expect(plan.getByRole('link', { name: 'Akademi dersleri' })).toHaveAttribute('href', '#/ogren/liste/kategori/skills');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sw).toBeLessThanOrEqual(1);

  // İkinci değerlendirme değişimi gösterir; kilit artık PIN ister.
  await page.reload();
  await page.getByRole('link', { name: 'Değerlendir' }).click();
  await page.getByLabel('PIN', { exact: true }).fill('1111');
  await page.getByRole('button', { name: 'Aç' }).click();
  await expect(page.getByRole('alert')).toHaveText('PIN yanlış.');
  await page.getByLabel('PIN', { exact: true }).fill('4826');
  await page.getByRole('button', { name: 'Aç' }).click();
  await page.locator('.sk-field[data-skill="freeThrow"]').getByRole('slider').fill('45');
  await page.waitForTimeout(5); // farklı değerlendirme zamanı
  await page.getByRole('button', { name: 'Değerlendirmeyi kaydet' }).click();
  await expect(page.locator('.sk-group li', { hasText: 'Serbest atış' }).locator('.sk-delta')).toHaveText('+7');
  await expect(page.locator('.sk-history li')).toHaveCount(2);
  expect(errs).toEqual([]);
});
