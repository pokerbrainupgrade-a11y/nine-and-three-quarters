// Upgrade from the previous release (default: v2.0.0, commit d80b420) to the working tree, in Chromium and WebKit.
// Catches: a phone with the previous version installed opening the site and getting stale code (no pictures, no Gallery).
const { chromium, webkit } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const ROOT = path.resolve(__dirname, '..'), FROM = process.argv[2] || 'd80b420';
const OLD = fs.mkdtempSync(path.join(os.tmpdir(), 'n34-old-'));
execSync(`git -C "${ROOT}" archive ${FROM} -- index.html sw.js manifest.webmanifest assets/app.js assets/app.css assets/data.js assets/fonts icons $(git -C "${ROOT}" ls-tree -r --name-only ${FROM} assets/img | grep -v /src/ | tr '\n' ' ') | tar -x -C "${OLD}"`);
let root = OLD;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': /index\.html$|sw\.js$/.test(p) ? 'no-cache' : 'max-age=600' }); r.end(b); }); });
// GitHub Pages sends max-age=600 on everything. The page and sw.js are served no-cache here to stand for "more than
// ten minutes since the last visit"; every other file keeps the 10-minute browser cache, which is the hard case.
function chromePath() { if (fs.existsSync(chromium.executablePath())) return undefined; const c = path.join(os.homedir(), 'Library/Caches/ms-playwright'); for (const d of fs.readdirSync(c).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])) { const p = path.join(c, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if (fs.existsSync(p)) return p; } }
(async () => {
  await new Promise(r => srv.listen(8138, '127.0.0.1', r)); let fail = 0;
  for (const [name, launch] of [['chromium', () => chromium.launch({ executablePath: chromePath() })], ['webkit', () => webkit.launch()]]) {
    root = OLD; const b = await launch(); const c = await b.newContext({ viewport: { width: 393, height: 852 } }); await c.addInitScript(() => { try { sessionStorage.setItem('n34-arrived', '1'); } catch (e) {} }); const p = await c.newPage();
    await p.goto('http://127.0.0.1:8138/'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(2000); await p.reload(); await p.waitForTimeout(1000);
    const before = await p.evaluate(() => window.N34 && window.N34.version);
    root = ROOT; const opens = [];
    for (let i = 1; i <= 3; i++) { // each "open" = the user launching the app again
      await p.goto('about:blank'); await p.goto('http://127.0.0.1:8138/#/day/2'); await p.waitForTimeout(4500); // leave and come back = a real reopen
      opens.push(await p.evaluate(() => ({ v: window.N34 && window.N34.version, gallery: !!document.querySelector('#tabs a[href="#/gallery"]'), pics: [...document.querySelectorAll('#view img')].filter(i => i.complete && i.naturalWidth > 0).length, broken: [...document.querySelectorAll('#view img')].filter(i => i.complete && i.naturalWidth === 0).length })));
    }
    const ok = opens[0].gallery && opens[0].pics > 0 && opens[0].broken === 0; if (!ok) fail++;
    console.log((ok ? 'PASS ' : 'FAIL ') + name + ' ' + before + ' → new: ' + JSON.stringify(opens));
    await b.close();
  }
  srv.close(); fs.rmSync(OLD, { recursive: true, force: true }); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
