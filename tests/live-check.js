// Live site check after a ship: iPhone-size screenshots in WebKit (Safari's engine) + offline check in Chromium.
const { webkit, chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const URL = 'https://pokerbrainupgrade-a11y.github.io/nine-and-three-quarters/';
const OUT = path.resolve(__dirname, '../design/live');
function chromePath() { const c = path.join(os.homedir(), 'Library/Caches/ms-playwright'); for (const d of fs.readdirSync(c).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])) { const p = path.join(c, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if (fs.existsSync(p)) return p; } }
(async () => {
  const out = {};
  const w = await webkit.launch(); const c = await w.newContext({ ...devices['iPhone 15'], timezoneId: 'America/Phoenix' }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(URL + '?v=' + Date.now()); await p.waitForTimeout(700);
  out.arrivalShown = await p.locator('[data-testid="arrival"]').count();
  await p.waitForFunction(() => window.N34 && N34.barrier() && N34.barrier().mode() !== 'loading', null, { timeout: 20000 }).catch(() => {});
  out.wall = await p.evaluate(() => N34.barrier() ? { mode: N34.barrier().mode(), ...N34.barrier().info() } : null);
  await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, '1-arrival-iphone.png') });
  await p.mouse.click(160, 620); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, '1b-arrival-opening-iphone.png') });
  await p.waitForTimeout(2600); out.wallGoneAfterTap = (await p.locator('[data-testid="arrival"]').count()) === 0;
  out.version = await p.evaluate(() => window.N34 && window.N34.version);
  await p.screenshot({ path: path.join(OUT, '2-today-iphone.png') });
  for (const [n, h] of [['3-day2', '#/day/2'], ['4-wing-baby', '#/wing/baby'], ['5-trackers', '#/trackers'], ['6-gallery', '#/gallery']]) { await p.goto(URL + h); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(OUT, n + '-iphone.png') }); }
  await p.click('.gt >> nth=2'); await p.waitForTimeout(1500); out.viewer = await p.evaluate(() => { const i = document.querySelector('[data-testid="vimg"]'); return !!i && i.naturalWidth > 0 && document.querySelector('[data-testid="vcredit"]').innerText.length > 8; }); await p.screenshot({ path: path.join(OUT, '7-viewer-iphone.png') });
  out.pictures = await p.evaluate(() => Object.keys(window.N34.images().slots).length);
  out.webkitErrors = errs; await w.close();
  const b = await chromium.launch({ executablePath: fs.existsSync(chromium.executablePath()) ? undefined : chromePath() });
  const cc = await b.newContext({ viewport: { width: 393, height: 852 } }); await cc.addInitScript(() => sessionStorage.setItem('n34-arrived', '1')); const q = await cc.newPage();
  await q.goto(URL); await q.evaluate(() => navigator.serviceWorker.ready); await q.waitForTimeout(2500); await q.reload(); await q.waitForTimeout(1000);
  out.wall3dStored = await q.evaluate(async () => !!(await caches.match(new URL('assets/vendor/three-0.160.0.module.min.js', location.href).href)) && !!(await caches.match(new URL('assets/barrier/brick-color.webp?v=' + N34.version, location.href).href)));
  await cc.setOffline(true); const off = {};
  for (const h of ['#/today', '#/day/3', '#/wing/staci', '#/gallery', '#/trackers']) { try { await q.goto(URL + h); await q.reload(); await q.waitForTimeout(800); off[h] = await q.evaluate(() => !!document.querySelector('[data-route]') && [...document.images].every(i => !i.complete || i.naturalWidth > 0)); } catch (e) { off[h] = 'FAIL ' + e.message.split('\n')[0]; } }
  out.offline = off; out.cache = await q.evaluate(async () => (await caches.keys()).join()); await b.close();
  console.log(JSON.stringify(out, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
