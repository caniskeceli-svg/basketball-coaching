import { expect, test } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

test('akademi ana ekranı: 5 akademi, Rookie/Rising/All-Star 105 ders, Pro ve Elite hazırlanıyor', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/ogren');
  await expect(page.locator('.academy-card')).toHaveCount(5);
  await expect(page.locator('.academy-card').first()).toContainText('0/105');
  await expect(page.locator('.academy-planned')).toHaveCount(2);
  for (const a of ['rookie', 'rising', 'allstar']) {
    await page.goto(`./#/ogren/a/${a}`);
    await expect(page.locator('.path-nodes .node')).toHaveCount(105);
  }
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
    const choices = page.locator('.choice:not([disabled])');
    if (await choices.count()) {
      const correct = choices.getByText(/Ligden lige değişir|Oyunun basit kuralı/);
      const order = await choices.allTextContents();
      const wrong = choices.getByText(/Evet, her yerde aynıdır|^Resmî basketbol kuralı$/);
      await wrong.click();
      expect(await choices.allTextContents()).toEqual(order);
      await correct.click();
      continue;
    }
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

test('ders senaryosu ipucu, yeniden başlatma ve derse dönüş', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/ogren/rs-yakalama-hazirlik');
  await page.getByRole('button', { name: 'Devam', exact: true }).click();
  const scenario = page.locator('.scenario-run');
  await scenario.getByRole('button', { name: 'Başla', exact: true }).click();
  const hint = scenario.getByRole('button', { name: 'İpucu', exact: true });
  await hint.click();
  await expect(hint).toHaveAttribute('aria-pressed', 'true');
  await scenario.locator('.match-stage').click();
  await page.keyboard.down('Space');
  await page.waitForTimeout(700);
  await page.keyboard.up('Space');
  const result = scenario.getByRole('dialog');
  await expect(result).toBeVisible({ timeout: 12000 });
  await expect.poll(() => page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('basket-taktik.data.v2') ?? '{}');
    return Object.values(data.answers ?? {}).flat().some((a) => typeof a === 'object' && a !== null && 'q' in a && a.q === 'ak:rs-yakalama-hazirlik:2:h');
  })).toBe(true);
  await result.getByRole('button', { name: 'Baştan başla' }).click();
  await scenario.getByRole('button', { name: 'Başla', exact: true }).click();
  await expect(hint).toHaveAttribute('aria-pressed', 'false');
  await scenario.locator('.match-toolbar').getByRole('button', { name: 'Atla', exact: true }).click();
  await expect(page.locator('.choice').first()).toBeVisible();
  expect(errs).toEqual([]);
});

test('IQ merkezi: mod açılır ve soru gösterilir', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/iq');
  await expect(page.locator('.iq-mode')).toHaveCount(19);
  await page.goto('./#/iq/taktik');
  await expect(page.locator('.choice').first()).toBeVisible();
  await page.locator('.choice').first().click();
  expect(errs).toEqual([]);
});

test('All-Star dersi: çoklu perspektif sorusu açılır', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/ogren/as-pnr-perspektif');
  for (let i = 0; i < 6 && !(await page.locator('.choice').count()); i++) await page.getByRole('button', { name: 'Devam' }).first().click();
  await expect(page.locator('.choice').first()).toBeVisible();
  expect(errs).toEqual([]);
});

test('İzle: perspektif değiştir, görev paneli; Taktik Laboratuvarı pas sonucu verir', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/izle/hedge');
  await page.locator('.side-switch button').nth(1).click();
  await page.locator('.pos-switch button').nth(4).click();
  await expect(page.locator('.role-panel')).toContainText('önüne bir iki adım');
  await page.locator('.btn-lab').click();
  await expect(page.locator('.lab')).toBeVisible();
  await page.getByRole('radio', { name: 'Pas' }).click();
  await page.locator('.court-wrap').scrollIntoViewIfNeeded();
  // hedge adım 1: 2 sağ kanatta (12.9, 6.4) — SVG koordinatını ekran pikseline çevir.
  const pt = await page.locator('.court-wrap svg').evaluate((s: SVGSVGElement) => { const m = s.getScreenCTM()!; const p = s.createSVGPoint(); p.x = 12.9; p.y = 6.4; const q = p.matrixTransform(m); return { x: q.x, y: q.y }; });
  await page.mouse.click(pt.x, pt.y);
  await expect(page.locator('.lab-queue li')).toHaveCount(1);
  await page.getByRole('button', { name: 'Başlat', exact: true }).click();
  await expect(page.locator('.lab-outcomes li')).toHaveCount(1);
  expect(errs).toEqual([]);
});

test('IQ 2.0: görev tanıma modu soru gösterir', async ({ page }) => {
  const errs = collectErrors(page);
  await onboard(page);
  await page.goto('./#/iq/gorev');
  await expect(page.locator('.choice').first()).toBeVisible();
  expect(errs).toEqual([]);
});
