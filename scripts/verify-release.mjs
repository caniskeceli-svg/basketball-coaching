import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const pwaOnly = args.includes('--pwa-only');
const [baselinePath, currentPath = 'dist', evidencePath = 'test-results/release-2b1'] = args.filter((arg) => arg !== '--pwa-only');
if (!baselinePath) throw new Error('Usage: node scripts/verify-release.mjs <baseline-dist> [current-dist] [evidence-dir] [--pwa-only]');
const baseline = resolve(baselinePath);
const current = resolve(currentPath);
const evidence = resolve(evidencePath);
const base = '/basketball-coaching/';
const dataKey = 'basket-taktik.data.v2';
const epochKey = 'basket-taktik.epoch';
const settingsKey = 'basket-taktik.settings';
const date = 1764547200000;
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const exercise = JSON.parse(await readFile('src/plays/02-bosluk.json', 'utf8'));
const play = { ...exercise, id: 'mine-sentetik', title: 'Sentetik taktik' };
const profile = { id: 'sentetik-a', name: 'Sentetik Oyuncu A', jersey: '24', position: 2, teamColor: 'red', theme: 'kid', quizScope: 'all', favStar: null, favTeam: null, createdAt: date };
const fixture = {
  version: 2, activeId: profile.id,
  profiles: [profile, { ...profile, id: 'sentetik-b', name: 'Sentetik Oyuncu B', position: 5, theme: 'coach' }],
  myPlays: [play], games: { [profile.id]: { 'sut-ustasi': { best: 7, played: 2, last: date } } },
  progress: { [profile.id]: { bosluk: date }, 'sentetik-b': { 'r-adimlama': date } },
  answers: { [profile.id]: [{ i: 'sentetik-cevap', t: date, s: 'ders', k: 'karar', p: 2, q: 'ak:bosluk:2', ok: 1 }] },
  stamps: { ['profile:' + profile.id]: date }, deleted: {}, updatedAt: date,
};
const initialState = { [dataKey]: JSON.stringify(fixture), [epochKey]: '2026-11-30' };
const requestErrors = new Set();

async function site(start) {
  let root = start;
  let workerTag = '';
  const assets = new Map();
  const server = createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
      if (pathname === '/ready') { res.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html>'); return; }
      if (!pathname.startsWith(base)) { res.writeHead(404).end(); return; }
      const relative = pathname.slice(base.length) || 'index.html';
      if (relative === '__fixture') { res.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html>'); return; }
      const file = resolve(root, relative);
      if (!file.startsWith(root + sep)) { res.writeHead(404).end(); return; }
      const tag = relative === 'sw.js' ? workerTag : '';
      const key = file + tag;
      const type = extname(file);
      if (!assets.has(key)) {
        const fileBytes = await readFile(file);
        const raw = tag ? Buffer.concat([fileBytes, Buffer.from('\n//' + tag + '\n')]) : fileBytes;
        assets.set(key, { raw, gz: ['.js', '.html', '.css', '.svg'].includes(type) ? gzipSync(raw) : null });
      }
      const { raw, gz } = assets.get(key);
      const compressed = gz && req.headers['accept-encoding']?.includes('gzip');
      const body = compressed ? gz : raw;
      res.writeHead(200, { 'Content-Type': types[type] ?? 'application/octet-stream', 'Cache-Control': 'no-cache',
        'Content-Length': body.length, ...(compressed ? { 'Content-Encoding': 'gzip' } : {}) }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return {
    url: 'http://127.0.0.1:' + server.address().port + base,
    install(dir, tag = '') { root = dir; workerTag = tag; },
    close: () => new Promise((done) => server.close(done)),
  };
}

async function newSession(browser, origin, options = {}, state = initialState) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on('pageerror', (e) => requestErrors.add(e.message));
  await page.goto(origin + '__fixture');
  await page.evaluate((values) => {
    for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
    sessionStorage.setItem('basket-taktik.session.picked', '1');
  }, state);
  return { context, page };
}

async function assetInfo(dir) {
  const html = await readFile(resolve(dir, 'index.html'), 'utf8');
  const file = /<script[^>]+src="([^"]+\.js)"/.exec(html)[1];
  const bytes = await readFile(resolve(dir, file.replace(base, '')));
  return { file, raw: bytes.length, gzip: gzipSync(bytes).length };
}

async function navigate(page, hash, selector) {
  return page.evaluate(({ hash, selector }) => new Promise((done, fail) => {
    const t = performance.now();
    const timeout = setTimeout(() => { observer.disconnect(); fail(new Error('Route did not render: ' + hash)); }, 10000);
    const observer = new globalThis.MutationObserver(() => {
      if (!globalThis.document.querySelector(selector)) return;
      clearTimeout(timeout);
      observer.disconnect();
      globalThis.requestAnimationFrame(() => done(performance.now() - t));
    });
    observer.observe(globalThis.document.body, { childList: true, subtree: true });
    globalThis.location.hash = hash;
  }), { hash, selector });
}

async function sample(browser, origin) {
  const { context, page } = await newSession(browser, origin, { viewport: { width: 1280, height: 860 }, serviceWorkers: 'block' });
  try {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('.home h1').waitFor();
    await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length);
    const home = await page.evaluate(() => ({
      fcp: performance.getEntriesByName('first-contentful-paint')[0].startTime,
      js: performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).reduce((sum, r) => sum + r.encodedBodySize, 0),
    }));
    const academy = await navigate(page, '#/ogren', '.academy-card');
    const lesson = await navigate(page, '#/ogren/r-mini-kurallar', '.learn-card');
    const match = await navigate(page, '#/mac', '.match-setup h1');
    await page.locator('.match-setup .btn-primary').click();
    await page.locator('.match-canvas.pixel').waitFor();
    await cdp.send('HeapProfiler.collectGarbage');
    const { usedSize } = await cdp.send('Runtime.getHeapUsage');
    return { ...home, academy, lesson, match, heap: usedSize };
  } finally {
    await context.close();
  }
}

async function screenshots(browser, origin, label) {
  for (const [size, width, height, touch] of [['portrait', 360, 640, true], ['landscape', 640, 360, true], ['desktop', 1280, 860, false], ['tablet', 834, 1112, true]]) {
    const { context, page } = await newSession(browser, origin, { viewport: { width, height }, hasTouch: touch, isMobile: touch, serviceWorkers: 'block' });
    try {
      await page.goto(origin + '#/mac');
      await page.locator('.match-setup .btn-primary').click();
      await page.locator('.match-canvas.pixel').waitFor();
      await page.locator('.match-overlay.intro').waitFor({ state: 'hidden' });
      await page.screenshot({ path: resolve(evidence, label + '-' + size + '.png') });
      if (label === 'sonra') {
        const toolbar = await page.locator('.match-toolbar').boundingBox();
        assert(toolbar && toolbar.y + toolbar.height <= height + 5, size + ': match toolbar below the viewport ' + JSON.stringify(toolbar));
      }
    } finally { await context.close(); }
  }
}

const saved = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), dataKey);
function waitForActiveWorker(page, scope) {
  return page.evaluate(async (url) => {
    const end = performance.now() + 15000;
    while (performance.now() < end) {
      const registration = await navigator.serviceWorker.getRegistration(url);
      if (!registration?.installing && !registration?.waiting && registration?.active?.state === 'activated') return;
      await new Promise((done) => setTimeout(done, 50));
    }
    throw new Error('Release worker did not become active');
  }, scope);
}
async function control(page) {
  await waitForActiveWorker(page, page.url());
  if (!await page.evaluate(() => !!navigator.serviceWorker.controller)) {
    const previous = page.url();
    await page.goto(new URL('/ready', previous).href);
    await page.goto(previous);
  }
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
}
const update = (page) => page.evaluate(async () => (await navigator.serviceWorker.ready).update());
const homeReady = (page) => page.locator('.home h1').waitFor();
const entryOnPage = (page) => page.evaluate(() => globalThis.document.querySelector('script[type="module"][src]')?.getAttribute('src'));

async function activateAfterClosing(page, site) {
  const next = await page.context().newPage();
  next.on('pageerror', (error) => requestErrors.add(error.message));
  await next.goto(new URL('/ready', site.url).href);
  await page.close();
  await waitForActiveWorker(next, site.url);
  await next.evaluate(() => sessionStorage.setItem('basket-taktik.session.picked', '1'));
  await next.goto(site.url);
  await homeReady(next);
  await control(next);
  return next;
}

async function verifyPwa(browser, site, oldEntry, newEntry) {
  site.install(baseline);
  const { context, page: old } = await newSession(browser, site.url);
  try {
    await old.goto(site.url);
    await homeReady(old);
    await control(old);
    const before = await saved(old);
    assert.equal(before.profiles.length, 2);
    assert.equal(before.answers[profile.id][0].q, 'ak:bosluk:2');
    assert.equal(before.myPlays[0].id, play.id);
    assert.equal(before.games[profile.id]['sut-ustasi'].best, 7);
    site.install(current);
    await update(old);
    assert.deepEqual(await saved(old), before);
    // Kurulum tamamlanana kadar eski sürüm açık kalır.
    await old.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      await new Promise((done, fail) => {
        const end = performance.now() + 12000;
        const wait = () => {
          if (registration.waiting) done(true);
          else if (performance.now() >= end) fail(new Error('Release worker did not finish installing'));
          else setTimeout(wait, 50);
        };
        wait();
      });
    });

    const page = await activateAfterClosing(old, site);
    if (await entryOnPage(page) !== newEntry) {
      await page.reload();
      await homeReady(page);
    }
    assert.equal(await entryOnPage(page), newEntry);
    assert.deepEqual(await saved(page), before);
    console.log('OK v2 data survived old-to-current service-worker activation');

    site.install(current, 'synthetic update check');
    const time = await page.evaluate(() => performance.timeOrigin);
    await update(page);
    await page.locator('.pwa-update button').waitFor();
    assert.equal(await page.evaluate(() => performance.timeOrigin), time);
    await page.locator('.pwa-update button').click();
    await page.waitForFunction((previous) => performance.timeOrigin !== previous, time);
    await homeReady(page);
    await control(page);
    assert.deepEqual(await saved(page), before);
    console.log('OK current PWA waited for the Update button and retained v2 data');

    await context.setOffline(true);
    for (const [route, target] of [['ogren', '.academy-card'], ['ogren/r-mini-kurallar', '.learn-card'], ['ogren/senaryo/sut-zamani', '.scenario-run'], ['izle/ver-kac', '.page-player .court'], ['mac', '.match-setup']]) {
      await page.goto(site.url + '#/' + route);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator(target).first().waitFor();
      if (route === 'ogren/r-mini-kurallar') {
        for (let i = 0; i < 2; i++) await page.locator('.learn-card .btn-primary').click();
        for (const text of ['Ligden lige değişir, koça soralım', 'Oyunun basit kuralı, resmî kural değil']) {
          await page.getByRole('button', { name: text, exact: true }).click();
          await page.locator('.feedback button').click();
        }
        await page.locator('.lesson-review').waitFor();
        await page.reload();
        await page.locator('.learn-card').waitFor();
        assert((await saved(page)).progress[profile.id]['r-mini-kurallar'] > 0);
      }
    }
    await page.locator('.match-setup .btn-primary').click();
    await page.locator('.match-canvas.pixel').waitFor();
    await context.setOffline(false);
    console.log('OK offline cold route reloads for academy, lesson, scenario, tactic and match');

    const latest = await saved(page);
    site.install(baseline);
    await update(page);
    const rolledBack = await activateAfterClosing(page, site);
    if (await entryOnPage(rolledBack) !== oldEntry) {
      await rolledBack.reload();
      await homeReady(rolledBack);
    }
    assert.equal(await entryOnPage(rolledBack), oldEntry);
    assert.deepEqual(await saved(rolledBack), latest);
    console.log('OK rollback to previous service worker retained profiles, progress, answers, plays and scores');
    await context.setOffline(true);
    await rolledBack.reload({ waitUntil: 'domcontentloaded' });
    await homeReady(rolledBack);
    assert.equal(await entryOnPage(rolledBack), oldEntry);
    assert.deepEqual(await saved(rolledBack), latest);
    console.log('OK previous release opened offline after rollback and retained player data');
  } finally { await context.close(); }
}

await mkdir(evidence, { recursive: true });
const old = await site(baseline);
const now = await site(current);
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
try {
  const data = { chrome: browser.version(), old: await assetInfo(baseline), now: await assetInfo(current) };
  if (!pwaOnly) {
    const samples = { old: [], now: [] };
    for (let i = 0; i < 5; i++) {
      for (const [key, origin] of (i % 2 ? [['now', now.url], ['old', old.url]] : [['old', old.url], ['now', now.url]])) {
        samples[key].push(await sample(browser, origin));
      }
    }
    const medians = (runs) => Object.fromEntries(Object.keys(runs[0]).map((k) => [k, runs.map((r) => r[k]).sort((a, b) => a - b)[2]]));
    data.samples = samples;
    data.medians = { old: medians(samples.old), now: medians(samples.now) };
    console.log(JSON.stringify({ old: data.old, now: data.now, medians: data.medians }, null, 2));
    await screenshots(browser, old.url, 'once');
    await screenshots(browser, now.url, 'sonra');
  }
  await writeFile(resolve(evidence, 'olcum.json'), JSON.stringify(data, null, 2));

  const v1 = await newSession(browser, now.url, {}, {
    'basket-taktik.profile': JSON.stringify(profile),
    'basket-taktik.myPlays': JSON.stringify([play]),
    [settingsKey]: JSON.stringify({ theme: 'coach', quizScope: 'all' }),
  });
  await v1.page.goto(now.url);
  await homeReady(v1.page);
  const converted = await saved(v1.page);
  assert.equal(converted.profiles[0].name, profile.name);
  assert.equal(converted.profiles[0].theme, 'coach');
  assert.equal(converted.myPlays[0].id, play.id);
  await v1.page.reload();
  await homeReady(v1.page);
  assert.deepEqual(await saved(v1.page), converted);
  await v1.context.close();
  console.log('OK unmarked v1 browser migration preserved profile, play and settings and was idempotent');

  await verifyPwa(browser, old, data.old.file, data.now.file);
  assert.deepEqual([...requestErrors], []);
} finally {
  await browser.close();
  await Promise.all([old.close(), now.close()]);
}
