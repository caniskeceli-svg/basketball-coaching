import { expect, test } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

test('ana sayfadan maç planı açılır ve çevrimdışı dersle başlar', async ({ page, context }) => {
  const errors = collectErrors(page);
  await onboard(page);
  await expect(page.getByRole('status').filter({ hasText: 'Çevrimdışı kullanım hazır.' })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole('link', { name: /Maça Hazırlan/ }).click();
  await page.getByRole('button', { name: '5 dk', exact: true }).click();
  await page.getByRole('button', { name: 'Planı başlat' }).click();
  await expect(page.locator('.lesson-page .learn-card')).toBeVisible();
  await page.getByRole('button', { name: 'Çalışma sırası' }).click();
  await expect(page.locator('.training-tasks li')).toHaveCount(4);
  await expect(page.locator('.training-tasks')).toContainText('IQ sorusu');
  await expect(page.locator('.training-tasks')).toContainText('Saha görevi');
  expect(errors).toEqual([]);
});

test('maç analizi hatayı, açık oyuncuyu ve iki ayrı kararı gösterir', async ({ page }) => {
  const errors = collectErrors(page);
  await onboard(page);
  await page.goto('./#/ogren/film/ilk-acik-pas');
  await page.getByRole('button', { name: 'Kareyi incele' }).click();
  await page.getByRole('button', { name: 'Kare 1', exact: true }).click();
  await expect(page.getByText(/savunmacıların konumunu tekrar karşılaştır/)).toBeVisible();
  await page.getByRole('button', { name: 'Kare 2', exact: true }).click();
  await page.getByRole('button', { name: '2 numara', exact: true }).click();
  await page.getByRole('button', { name: 'Boş kanada pas' }).click();
  await expect(page.locator('.branch')).toBeVisible();
  await page.getByRole('button', { name: 'Yakın el üzerinden şut' }).click();
  await page.getByRole('button', { name: 'Analizi bitir' }).click();
  await expect(page.getByText(/Analiz tamamlandı/)).toBeVisible();
  await page.getByRole('button', { name: /Savunma · 1/ }).click();
  await expect(page.getByRole('button', { name: 'Topun ve potanın arasında kal' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('ders içi sözlük diyalogu ilerleme konumunu korur', async ({ page }) => {
  const errors = collectErrors(page);
  await onboard(page);
  await page.goto('./#/ogren/pro-horns-tercih');
  await page.getByRole('button', { name: 'Horns', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Horns' });
  await expect(dialog.getByText(/İki oyuncu dirseklerde/)).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Horns Twist/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Horns', exact: true })).toBeFocused();
  await expect(page).toHaveURL(/pro-horns-tercih$/);
  expect(errors).toEqual([]);
});
