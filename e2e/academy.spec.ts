import { expect, test } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

test('akademi ana ekranı: 5 akademi, Rookie 105 ders, diğerleri hazırlanıyor', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/ogren');
  await expect(page.locator('.academy-card')).toHaveCount(5);
  await expect(page.locator('.academy-card').first()).toContainText('0/105');
  await expect(page.locator('.academy-planned')).toHaveCount(4);
  await page.goto('./#/ogren/a/rookie');
  await expect(page.locator('.path-nodes .node')).toHaveCount(105);
  await page.goto('./#/ogren/a/elite');
  await expect(page.locator('.planned')).toBeVisible();
  expect(errs).toEqual([]);
  const scrollW = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(scrollW).toBeLessThanOrEqual(1);
});

test('bir dersi baştan sona bitir: ilerleme ve yıldız kaydedilir', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/ogren/r-mini-kurallar');
  for (let i = 0; i < 15; i++) {
    if (await page.locator('.lesson-review').count()) break;
    const fb = page.locator('.feedback button');
    if (await fb.count()) { await fb.first().click(); continue; }
    const choice = page.locator('.choice:not([disabled])');
    if (await choice.count()) { await choice.first().click(); continue; }
    await page.getByRole('button', { name: 'Devam' }).first().click();
  }
  await expect(page.locator('.lesson-review')).toBeVisible();
  await page.goto('./#/ogren/a/rookie');
  await expect(page.locator('.node.done')).toHaveCount(1);
  await page.goto('./#/gelisim');
  expect(errs).toEqual([]);
});

test('maç motoru senaryosu açılır, oynanır ve sonuç verir', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/ogren/senaryo/sut-zamani');
  await page.getByRole('button', { name: 'Başla', exact: true }).click();
  // Klavye: boşluk = şut (boştasın, şut zamanı)
  await page.locator('.match-stage').click();
  await page.keyboard.down('Space');
  await page.waitForTimeout(700);
  await page.keyboard.up('Space');
  await expect(page.locator('.match-overlay.teach')).toBeVisible({ timeout: 12000 });
  await expect(page.getByRole('button', { name: 'Baştan başla' })).toBeVisible();
  expect(errs).toEqual([]);
});

test('IQ merkezi: mod açılır ve soru gösterilir', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/iq');
  await expect(page.locator('.iq-mode')).toHaveCount(10);
  await page.goto('./#/iq/taktik');
  await expect(page.locator('.choice').first()).toBeVisible();
  await page.locator('.choice').first().click();
  expect(errs).toEqual([]);
});
