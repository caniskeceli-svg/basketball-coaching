import { expect, test } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

test('oyun salonu: kategori, arama, favori ve en az 30 oyun', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/oyunlar');
  await expect(page.getByRole('heading', { level: 1, name: 'Oyun Salonu' })).toBeVisible();
  const all = page.locator('.gc-grid').last().locator('.gc-card');
  expect(await all.count()).toBeGreaterThanOrEqual(30);
  await page.getByRole('tab', { name: 'İki kişilik' }).click();
  const two = await page.locator('.gc-card').evaluateAll((els) => els.map((e) => e.getAttribute('data-game')));
  expect(two).toEqual(expect.arrayContaining(['crazy-basket', 'basket-pong', 'horse']));
  expect(two).not.toContain('bos-alan');
  await page.getByRole('tab', { name: 'Tümü' }).click();
  await page.getByRole('searchbox').fill('pong');
  await expect(page.locator('.gc-card')).toHaveCount(1);
  await page.locator('.gc-card .gc-fav').click();
  await page.getByRole('searchbox').fill('');
  await page.getByRole('tab', { name: 'Favoriler' }).click();
  await expect(page.locator('.gc-card[data-game="basket-pong"]')).toBeVisible();
  await page.reload();
  await page.getByRole('tab', { name: 'Favoriler' }).click();
  await expect(page.locator('.gc-card[data-game="basket-pong"]')).toBeVisible();
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sw).toBeLessThanOrEqual(1);
  expect(errs).toEqual([]);
});

test('her oyun açılıyor, başlıyor ve hata vermiyor', async ({ page }) => {
  test.setTimeout(180_000);
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/oyunlar');
  const ids = await page.locator('.gc-grid').last().locator('.gc-card').evaluateAll((els) => els.map((e) => e.getAttribute('data-game')!));
  for (const id of ids) {
    if (['canli-savun', 'like', 'funder-hikaye'].includes(id)) continue;
    await page.goto(`./#/oyunlar/${id}`);
    await expect(page.locator('.gc-intro'), id).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nasıl oynanır?' }), id).toBeVisible();
    await page.getByRole('button', { name: 'Başla' }).click();
    await expect(page.locator('.gc-play'), id).toBeVisible();
    await page.waitForTimeout(400);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sw, `${id} yatay taşma`).toBeLessThanOrEqual(1);
  }
  expect(errs).toEqual([]);
});

test('duraklat, devam, yeniden başlat; oyun sonuna kadar oynanır ve sonuç kaydedilir', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.clock.install();
  await page.goto('./#/oyunlar/refleks');
  await page.getByRole('radio', { name: 'Kolay' }).click();
  await page.getByRole('button', { name: 'Başla' }).click();
  await expect(page.locator('.gc-hud')).toBeVisible();
  await page.clock.runFor(2000);
  await page.getByRole('button', { name: 'Duraklat' }).click();
  await expect(page.getByRole('dialog', { name: 'Duraklatıldı' })).toBeVisible();
  await page.clock.runFor(400); // HUD 150 ms'de bir yenilenir; son değeri otursun.
  const before = await page.locator('.gc-hud').textContent();
  await page.clock.runFor(5000);
  expect(await page.locator('.gc-hud').textContent()).toBe(before);
  await page.getByRole('button', { name: 'Devam et' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Yeniden başlat' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // Bu oyunda tuşa basılmazsa da 45 sn sonunda sona erer.
  for (let i = 0; i < 50; i++) await page.clock.runFor(1000);
  await expect(page.locator('.gc-result')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tekrar oyna' })).toBeVisible();
  await page.goto('./#/oyunlar');
  await expect(page.getByRole('heading', { name: 'Son oynananlar' })).toBeVisible();
  const saved = await page.evaluate(() => Object.keys(localStorage).some((k) => (localStorage.getItem(k) ?? '').includes('gc:n:refleks:')));
  expect(saved).toBe(true);
  expect(errs).toEqual([]);
});

test('eski mini oyun salon içinden açılır', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/oyunlar/smac');
  await page.getByRole('button', { name: 'Başla' }).click();
  await expect(page.locator('.gc-play')).toBeVisible();
  await page.goto('./#/oyunlar/savun');
  await expect(page.locator('h1').first()).toBeVisible();
  expect(errs).toEqual([]);
});
