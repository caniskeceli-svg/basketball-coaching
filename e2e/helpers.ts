import type { Page } from '@playwright/test';

/** Yeni profil oluşturup ana sayfaya gelir (tur ve yıldız seçimi atlanır). */
export async function onboard(page: Page, name = 'Oyuncu') {
  await page.goto('./');
  await page.getByRole('textbox').first().fill(name);
  await page.getByRole('button', { name: 'Devam' }).click();
  await page.getByRole('button', { name: 'Atla' }).click();
  await page.locator('.onboarding-actions .btn-primary').click();
  await page.getByRole('button', { name: 'Sonra seçerim' }).click();
  await page.locator('h1').first().waitFor();
}

/** Sayfa hatalarını toplar. */
export function collectErrors(page: Page): string[] {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  return errs;
}
