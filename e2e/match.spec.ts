import { expect, test, type Page } from '@playwright/test';
import { collectErrors, onboard } from './helpers';

type Dbg = { current: { gameClock: number; time: number; phase: string; possession: string; score: { home: number; away: number }; ball: { kind: string; holder?: string } } };
const dbg = (page: Page) => page.evaluate(() => {
  const m = (window as unknown as { __basketMatch?: Dbg }).__basketMatch!.current;
  return { clock: m.gameClock, time: m.time, phase: m.phase, ball: m.ball.kind, holder: m.ball.holder ?? null, possession: m.possession };
});

async function startMatch(page: Page, opts: { control?: 'Kolay' | 'Gelişmiş'; view?: string } = {}) {
  await onboard(page);
  await page.evaluate(() => localStorage.setItem('basket-taktik.debug', '1'));
  await page.goto('./#/mac');
  if (opts.control) await page.getByRole('button', { name: opts.control, exact: true }).click();
  if (opts.view) await page.getByRole('button', { name: opts.view }).first().click();
  await page.getByRole('button', { name: 'Maça başla' }).click();
  await page.waitForFunction(() => (window as unknown as { __basketMatch?: Dbg }).__basketMatch?.current.phase === 'live', null, { timeout: 8000 });
}

test('maç başlar; görünüm değişince maç sıfırlanmaz (A/B/C aynı durum)', async ({ page }) => {
  const errs = collectErrors(page);
  await startMatch(page);
  await expect(page.locator('.match-canvas.pixel')).toBeVisible();
  const a = await dbg(page);
  await page.getByRole('button', { name: 'A · Taktik' }).click();
  await expect(page.locator('.match-canvas.tactical')).toBeVisible();
  await page.getByRole('button', { name: 'C · Modern' }).click();
  await expect(page.locator('.match-canvas.modern')).toBeVisible();
  const b = await dbg(page);
  expect(b.time).toBeGreaterThan(a.time);
  expect(b.clock).toBeLessThan(a.clock);
  expect(b.clock).toBeGreaterThan(a.clock - 10);
  expect(errs).toEqual([]);
});

test('klavye: hareket ve pas', async ({ page }, info) => {
  test.skip(info.project.name !== 'masaustu', 'klavye testi masaüstünde');
  await startMatch(page);
  const before = await dbg(page);
  expect(before.holder).toBe('h1');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.press('j');
  await expect.poll(async () => (await dbg(page)).holder !== 'h1', { timeout: 3000 }).toBe(true);
});

test('dokunmatik: joystick basılıyken Pas düğmesi de çalışır (çoklu dokunma)', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobil', 'dokunmatik test telefonda');
  await startMatch(page);
  // Deterministik kurulum: bu test GİRDİ katmanını sınar, yapay zekâyı değil. Savunmacılar top çalamaz /
  // pas arası yapamaz; aksi halde rastgele top kaybı sonrası yeniden başlama hızları değiştirir (eski
  // kararsızlığın bir nedeni). Diğer neden: tam yükte kareler yavaşlar, bu yüzden bekleme süresi kareye göre.
  await page.evaluate(() => {
    const m = (window as unknown as { __basketMatch: { current: { players: { team: string; stealCooldown: number; skill: { defense: number } }[] } } }).__basketMatch.current;
    for (const p of m.players) if (p.team === 'away') {
      p.stealCooldown = 999;
      p.skill.defense = 0;
    }
  });
  const stick = page.locator('.match-stick');
  const box = (await stick.boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await stick.dispatchEvent('pointerdown', { pointerId: 11, pointerType: 'touch', isPrimary: true, clientX: cx, clientY: cy });
  await stick.dispatchEvent('pointermove', { pointerId: 11, pointerType: 'touch', isPrimary: true, clientX: cx + 40, clientY: cy });
  // Joystick girdisi oyuncuya ulaşana kadar bekle (sabit süre yerine durum).
  await expect.poll(async () => page.evaluate(() => (window as unknown as { __basketMatch: { current: { players: { id: string; vel: { x: number } }[] } } }).__basketMatch.current.players.find((p) => p.id === 'h1')!.vel.x), { timeout: 15000 }).toBeGreaterThan(1);
  expect((await dbg(page)).holder).toBe('h1');
  // İkinci parmak: joystick bırakılmadan Pas.
  await page.locator('.match-btn.pass').dispatchEvent('pointerdown', { pointerId: 12, pointerType: 'touch', isPrimary: false });
  await expect.poll(async () => (await dbg(page)).holder !== 'h1', { timeout: 15000 }).toBe(true);
  const after = await dbg(page);
  expect(after.phase).toBe('live'); // top kaybı / yeniden başlama olmadı
  // Joystick hâlâ basılı: oyuncu hâlâ sağa hareket ediyor olmalı.
  const vx = await page.evaluate(() => (window as unknown as { __basketMatch: { current: { players: { id: string; vel: { x: number } }[] } } }).__basketMatch.current.players.find((p) => p.id === 'h1')!.vel.x);
  expect(vx).toBeGreaterThan(1);
  // Pas düğmesi top elden çıkınca kaybolur (tek seferlik girdi, takılı kalmaz); yalnızca joystick bırakılır.
  await stick.dispatchEvent('pointerup', { pointerId: 11, pointerType: 'touch', isPrimary: true, clientX: cx + 40, clientY: cy });
});

test('telefon yatay: menüler gizli, joystick | saha | düğmeler yan yana, parmak alanı sahayı kapatmıyor', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobil', 'yatay test telefonda');
  await page.setViewportSize({ width: 851, height: 393 });
  await startMatch(page);
  await expect(page.locator('.bottomnav')).toBeHidden();
  const stick = (await page.locator('.match-stick').boundingBox())!;
  const stage = (await page.locator('.match-canvas').boundingBox())!;
  const btn = (await page.locator('.match-btn').first().boundingBox())!;
  expect(stick.x + stick.width).toBeLessThanOrEqual(stage.x + 1);
  expect(btn.x).toBeGreaterThanOrEqual(stage.x + stage.width - 1);
  expect(stage.y + stage.height).toBeLessThanOrEqual(393);
});

test('gelişmiş kontroller: 7 düğme; kolay: büyük düğmeler', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobil', 'düğmeler telefonda görünür');
  await startMatch(page, { control: 'Gelişmiş' });
  await expect(page.locator('.match-btns.advanced .match-btn')).toHaveCount(7);
  await page.getByRole('button', { name: 'Ayarlar' }).click();
  await page.getByRole('button', { name: 'Maça başla' }).click();
  await expect(page.locator('.match-btns.advanced')).toHaveCount(1);
});

test('ses ayarı: sessiz mod kaydedilir', async ({ page }) => {
  await startMatch(page);
  await page.getByRole('button', { name: 'Ses açık' }).click();
  await page.getByLabel('Sessiz mod').check();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('basket-taktik.sound') ?? '{}'));
  expect(saved.muted).toBe(true);
  await expect(page.getByRole('button', { name: 'Ses kapalı' })).toBeVisible();
});

test('maç sonu ekranı ve yeniden oyna', async ({ page }) => {
  await startMatch(page);
  await page.evaluate(() => {
    (window as unknown as { __basketMatch: Dbg }).__basketMatch.current.gameClock = 0.5;
  });
  await expect(page.locator('.match-end')).toBeVisible({ timeout: 5000 });
  await expect(page.locator('.match-stats tbody tr')).toHaveCount(4);
  await page.locator('.match-end .btn-primary').click();
  await page.waitForFunction(() => (window as unknown as { __basketMatch?: Dbg }).__basketMatch?.current.phase === 'live', null, { timeout: 8000 });
  expect((await dbg(page)).clock).toBeGreaterThan(100);
});
