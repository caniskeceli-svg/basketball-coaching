import { devices, expect, test } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

test('gizlilik sayfası kayıt öncesi, uygulamada ve Platform’da iki dille açılır', async ({ page }) => {
  const errors=collectErrors(page);
  await page.goto('./#/gizlilik');
  await expect(page.getByRole('heading',{name:'Kişisel verilerin korunması'})).toBeVisible();
  await expect(page.getByText('Taslak — hukuk incelemesi bekliyor')).toBeVisible();
  await page.goto('./#/platform/gizlilik');
  await expect(page.getByRole('heading',{name:'Kişisel verilerin korunması'})).toBeVisible();
  await page.evaluate(()=>localStorage.setItem('basket-taktik.lang','en'));
  await page.reload();
  await expect(page.getByRole('heading',{name:'Personal data protection'})).toBeVisible();
  await expect(page.getByText('Draft — pending legal review')).toBeVisible();
  expect(errors).toEqual([]);
});

test('iPhone ve yatay iPad profillerinde taslak sayfa yatay taşmaz', async ({ browser, baseURL }, testInfo) => {
  test.skip(testInfo.project.name!=='mobil','İki ayrı ekran profili bu koşulda denenir.');
  for (const options of [devices['iPhone 13'],devices['iPad (gen 7) landscape']]) {
    const context=await browser.newContext({...options,baseURL,locale:'tr-TR'});
    try {
      const page=await context.newPage();
      await page.goto('./#/gizlilik');
      await expect(page.getByRole('heading',{name:'Kişisel verilerin korunması'})).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
    } finally { await context.close(); }
  }
});

test('sunucu yapılandırması yoksa anonim anahtar kapalıdır ve istek oluşmaz', async ({ page }) => {
  const requests: string[]=[];
  page.on('request',request=>{if(request.url().includes('platform_usage_anonymous')) requests.push(request.url());});
  await onboard(page);
  await page.goto('./#/ayarlar');
  const toggle=page.getByRole('switch',{name:'Anonim kullanım istatistiği'});
  await expect(toggle).not.toBeChecked();
  await expect(toggle).toBeDisabled();
  await page.getByRole('link',{name:'Kişisel verilerin korunması'}).click();
  await expect(page.getByRole('heading',{name:'Kişisel verilerin korunması'})).toBeVisible();
  expect(requests).toEqual([]);
});
