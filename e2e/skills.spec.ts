import { expect, test } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

test('yetenek kartı: puanlar yetkili hesaptan gelir, çocuk yalnız görür', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/');
  await page.getByRole('link', { name: /Yetenek Kartı/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Yetenek Kartı' })).toBeVisible();
  await expect(page.getByText('Henüz değerlendirme yok.')).toBeVisible();
  await expect(page.getByText(/Yönetim panelinden girer/).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Değerlendir/ })).toHaveCount(0);

  // Sunucudan gelen iki değerlendirme (biri yönetici, biri okul) cihazdaki ilerlemeye birleşmiş gibi.
  await page.evaluate(() => {
    const key = 'basket-taktik.data.v2';
    const data = JSON.parse(localStorage.getItem(key)!);
    const t1 = 1761000000000, t2 = 1762000000000;
    data.progress[data.activeId] = {
      ...data.progress[data.activeId],
      [`sk:r:${t1}`]: 3, [`sk:v:${t1}:layup`]: 73, [`sk:v:${t1}:freeThrow`]: 38, [`sk:v:${t1}:passing`]: 61,
      [`sk:r:${t2}`]: 2, [`sk:v:${t2}:layup`]: 73, [`sk:v:${t2}:freeThrow`]: 45, [`sk:v:${t2}:passing`]: 61, 'sk:g:freeThrow': t2,
    };
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();
  await expect(page.locator('.sk-group li', { hasText: 'Sağ turnike' }).locator('.sk-val')).toHaveText('73');
  await expect(page.locator('.sk-group li', { hasText: 'Serbest atış' }).locator('.sk-delta')).toHaveText('+7');
  await expect(page.locator('.sk-history li')).toHaveCount(2);
  await expect(page.locator('.sk-history')).toContainText('Yönetici');
  await expect(page.locator('.sk-history')).toContainText('Okul / koç');
  const plan = page.locator('.sk-plan');
  await expect(plan.getByRole('heading', { level: 3 })).toContainText('Serbest atış');
  await expect(plan.getByRole('link', { name: 'Akademi dersleri' })).toHaveAttribute('href', '#/ogren/liste/kategori/skills');
  await expect(page.getByRole('link', { name: /Değerlendir/ })).toHaveCount(0);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sw).toBeLessThanOrEqual(1);
  expect(errs).toEqual([]);
});

test('antrenman: animasyonu izle, sahada say, ⚡ bonusu ve rozet kazan', async ({ page }) => {
  const errs = collectErrors(page);
  await page.clock.install({ time: new Date('2026-11-02T16:00:00') });
  await onboard(page);
  await page.goto('./#/yetenek');
  await page.getByRole('link', { name: /Antrenmana başla/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Antrenman' })).toBeVisible();

  const session = async (expectBolt: boolean) => {
    await page.locator('.sk-tile[data-skill="freeThrow"]').click();
    const go = page.getByRole('button', { name: 'Sahaya çık →' });
    await expect(go).toBeDisabled();
    await expect(page.locator('.dr-caption')).toContainText('nefes');
    await page.clock.runFor(8000);
    await expect(page.locator('.dr[data-watched]')).toBeVisible();
    await go.click();
    const finish = page.getByRole('button', { name: 'Bitirdim!' });
    for (let i = 0; i < 9; i++) await page.locator('.sk-tap').click();
    await expect(finish).toBeDisabled();
    await page.locator('.sk-tap').click();
    await finish.click();
    if (expectBolt) await expect(page.getByRole('heading', { name: 'Serbest atış: ⚡+1!' })).toBeVisible();
    else await expect(page.locator('.sk-reward h2').first()).toBeVisible();
    await page.getByRole('link', { name: 'Başka beceri çalış' }).click();
  };

  await session(false);
  await expect(page.locator('.sk-tile[data-skill="freeThrow"] .sk-pips i.on')).toHaveCount(1);
  await session(false);
  await expect(page.locator('.sk-tile[data-skill="freeThrow"] .sk-pips i.on')).toHaveCount(2);
  // Aynı gün üçüncü çalışma sayılmaz.
  await page.locator('.sk-tile[data-skill="freeThrow"]').click();
  await page.clock.runFor(8000);
  await page.getByRole('button', { name: 'Sahaya çık →' }).click();
  for (let i = 0; i < 10; i++) await page.locator('.sk-tap').click();
  await page.getByRole('button', { name: 'Bitirdim!' }).click();
  await expect(page.getByRole('heading', { name: 'Bugünlük bu beceri tamam!' })).toBeVisible();
  await page.getByRole('link', { name: 'Başka beceri çalış' }).click();

  // Ertesi gün ⚡+1 gelir.
  await page.clock.setSystemTime(new Date('2026-11-03T16:00:00'));
  await session(true);
  await expect(page.locator('.sk-tile[data-skill="freeThrow"] .sk-bolt')).toHaveText('⚡+1');
  await page.goto('./#/yetenek');
  await expect(page.locator('.sk-badges li.on')).toHaveCount(2);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sw).toBeLessThanOrEqual(1);
  expect(errs).toEqual([]);
});
