import { expect, test } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

test('Lejant odağı alır, Tab ile içeride kalır ve Escape odağı geri verir', async ({ page }) => {
  await onboard(page);
  const trigger = page.getByRole('button', { name: 'Lejant', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Lejant' });
  const close = dialog.getByRole('button', { name: 'Kapat' });
  await expect(close).toBeFocused();
  for (const key of ['Tab', 'Shift+Tab', 'Tab']) {
    await page.keyboard.press(key);
    await expect.poll(() => dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('Quiz konumu klavye ile ve sahaya dokunarak seçilebilir', async ({ page }) => {
  await onboard(page);
  await page.goto('./#/quiz');
  const readout = page.locator('.court-position-controls output');
  const right = page.getByRole('button', { name: 'Sağa git' });
  const check = page.getByRole('button', { name: 'Kontrol et' });
  await expect(check).toBeDisabled();
  const before = await readout.textContent();
  await right.focus();
  await page.keyboard.press('ArrowRight');
  await expect(readout).not.toHaveText(before ?? '');
  await expect(check).toBeEnabled();
  await check.press('Enter');
  await expect(page.locator('.feedback button')).toBeFocused();
  await page.locator('.feedback button').press('Enter');
  await expect(check).toBeDisabled();
  await page.locator('svg.court').click({ position: { x: 26, y: 40 } });
  await expect(check).toBeEnabled();
});

test('360 px ve yatay maçta kontroller erişilebilir', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobil', 'Dokunmatik ekran profili kullanılır.');
  const errs = collectErrors(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await onboard(page);
  await page.goto('./#/mac');
  await page.locator('.match-setup .btn-primary').click();
  await expect(page.locator('.match-canvas.pixel')).toBeVisible();
  await expect(page.locator('.match-side.left')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(361);
  await page.setViewportSize({ width: 640, height: 360 });
  const pause = page.locator('.match-toolbar').getByRole('button', { name: 'Duraklat' });
  const settings = page.locator('.match-toolbar').getByRole('button', { name: 'Ayarlar', exact: true });
  await expect(pause).toBeInViewport();
  await expect(settings).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(641);
  await settings.click();
  await expect(page.locator('.match-setup')).toBeVisible();
  expect(errs).toEqual([]);
});
