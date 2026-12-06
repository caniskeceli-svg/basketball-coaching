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

test('maç özetleri: lig sekmeleri ve dokununca gömülü oynatıcı', async ({ page }) => {
  const iso = new Date().toISOString();
  const v = (id: string, title: string) => ({ id, title, published: iso });
  await page.route('**/functions/v1/highlights', (r) => r.fulfill({ json: { updatedAt: iso, leagues: { nba: [v('aaaaaaaaaaa', 'NBA Game Highlights')], euroleague: [v('bbbbbbbbbbb', 'EuroLeague Round Highlights')], bsl: [] } } }));
  await page.route('https://i.ytimg.com/**', (r) => r.fulfill({ status: 204 }));
  await page.route('https://www.youtube-nocookie.com/**', (r) => r.fulfill({ body: '<html></html>', contentType: 'text/html' }));
  await onboard(page);
  await page.goto('./#/ozetler');
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(3);
  // Supabase adresi olmadan derlenen pakette yalnız resmî bağlantı görünür.
  if (await page.locator('.hl-status').count() === 0) {
    await expect(page.locator('.hl-panel a.btn')).toBeVisible();
    return;
  }
  await expect(page.locator('[data-video="aaaaaaaaaaa"]')).toBeVisible();
  await tabs.nth(1).click();
  await expect(page.locator('[data-league="euroleague"] [data-video="bbbbbbbbbbb"]')).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.locator('.hl-thumb').first().click();
  await expect(page.locator('iframe[src*="youtube-nocookie.com/embed/bbbbbbbbbbb"]')).toBeVisible();
});

test('filmler: izlediklerimi işaretle, yenileyince kalsın', async ({ page }) => {
  await onboard(page);
  await page.goto('./#/filmler');
  await expect(page.locator('.film-progress')).toContainText('0 / 50');
  const first = page.locator('.film-card').first();
  await first.getByRole('button', { name: /İzledim olarak işaretle/ }).click();
  await expect(first.getByRole('button', { name: /İzledim/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.film-progress')).toContainText('1 / 50');
  await page.reload();
  await expect(page.locator('.film-progress')).toContainText('1 / 50');
  await page.getByRole('button', { name: 'İzlediklerim' }).click();
  await expect(page.locator('.film-card')).toHaveCount(1);
  await page.locator('.film-card').first().getByRole('button', { name: /İzledim/ }).click();
  await expect(page.locator('.film-card')).toHaveCount(0);
  await expect(page.locator('.film-progress')).toContainText('0 / 50');
});
