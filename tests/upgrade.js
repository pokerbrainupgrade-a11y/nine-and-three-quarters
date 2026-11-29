// Upgrade path: a phone that installed v1 (commit a8cc42d) opens the site after the new version ships.
// Catches: blank screen from the old service worker serving stale v1 code, and lost tracker ticks.
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const V1 = fs.mkdtempSync(path.join(os.tmpdir(), 'n34-v1-'));
execSync(`git -C "${ROOT}" archive a8cc42d | tar -x -C "${V1}"`);
let root = V1; // switched to the new version mid-test, same origin
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(b); }); });
function chromePath() { const c = path.join(os.homedir(), 'Library/Caches/ms-playwright'); for (const d of fs.readdirSync(c).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])) { const p = path.join(c, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if (fs.existsSync(p)) return p; } }
(async () => {
  await new Promise(r => srv.listen(8135, '127.0.0.1', r));
  const b = await chromium.launch({ executablePath: chromium.executablePath && fs.existsSync(chromium.executablePath()) ? undefined : chromePath() });
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, timezoneId: 'America/Phoenix' }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  // 1. Install v1, tick two trackers the v1 way.
  await p.goto('http://127.0.0.1:8135/#trackers'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500);
  await p.reload(); await p.waitForTimeout(800);
  await p.evaluate(() => { toggle('bb', 0); toggle('spells', 2); });
  // 2. Ship the new version; reopen twice like a real phone would.
  root = ROOT;
  await p.goto('http://127.0.0.1:8135/'); await p.waitForTimeout(1500);
  const first = await p.evaluate(() => ({ route: !!document.querySelector('[data-route]'), text: document.body.innerText.length }));
  await p.reload(); await p.waitForTimeout(1500);
  await p.goto('http://127.0.0.1:8135/?noarrive=1#/trackers'); await p.waitForTimeout(800);
  const ticks = await p.evaluate(() => ['bb:0', 'spells:2', 'bb:1'].map(k => { const [g, i] = k.split(':'); const e = document.querySelector(`[data-act="trk"][data-grp="${g}"][data-i="${i}"]`); return e && e.getAttribute('aria-pressed'); }).join());
  const caches_ = await p.evaluate(async () => (await caches.keys()).join());
  const ok = first.route && ticks === 'true,true,false' && !/hogwarts-companion-v1/.test(caches_) && !errs.length;
  console.log((ok ? 'PASS' : 'FAIL') + ' v1 → v2 upgrade', JSON.stringify({ firstOpenRendered: first.route, ticks, caches: caches_, errors: errs.slice(0, 3) }));
  await b.close(); srv.close(); fs.rmSync(V1, { recursive: true, force: true });
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
