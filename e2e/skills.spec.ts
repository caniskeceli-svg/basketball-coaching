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
