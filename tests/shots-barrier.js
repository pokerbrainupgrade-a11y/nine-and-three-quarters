// Frames of the brick-doorway arrival at 0/25/50/75/100 %. Usage: node shots-barrier.js <tag> [outDir] [take]
//   node shots-barrier.js v1                      → design/iterations/barrier/v1-<take>-<size>-<pct>.png (both takes)
//   node shots-barrier.js final design/final/barrier grand
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), os = require('os'); const serve = require('./serve');
const ROOT = path.resolve(__dirname, '..'), tag = process.argv[2] || 'v1', OUT = path.resolve(ROOT, process.argv[3] || 'design/iterations/barrier'), only = process.argv[4];
const TOTAL = { quick: 2200, grand: 3500 }, PORT = 8139;
const SIZES = { iphone: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } };
function chromePath() { if (fs.existsSync(chromium.executablePath())) return undefined; const c = path.join(os.homedir(), 'Library/Caches/ms-playwright'); for (const d of fs.readdirSync(c).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])) { const p = path.join(c, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if (fs.existsSync(p)) return p; } }
(async () => {
  const srv = await serve(ROOT, PORT); const b = await chromium.launch({ executablePath: chromePath() }); fs.mkdirSync(OUT, { recursive: true });
  for (const take of Object.keys(TOTAL)) { if (only && only !== take) continue;
    for (const [size, opt] of Object.entries(SIZES)) {
      const c = await b.newContext({ ...opt, timezoneId: 'America/Phoenix', serviceWorkers: 'block' }); const p = await c.newPage();
      await p.goto(`http://127.0.0.1:${PORT}/?barrier=demo&take=${take}`); await p.waitForTimeout(1200);
      const info = await p.evaluate(() => ({ bricks: document.querySelectorAll('#arrival .bk').length, arch: document.querySelectorAll('#arrival .bk.a').length }));
      const name = pct => path.join(OUT, `${tag}-${take}-${size}-${String(pct).padStart(3, '0')}.png`);
      await p.screenshot({ path: name(0) });
      await p.evaluate(() => { window.setTimeout = () => 0; }); // hold the end-of-sequence clean-up while frames are sampled
      const vp = opt.viewport; await p.mouse.click(vp.width * 0.4, vp.height * 0.72); // tap left of centre, low: the ripple should start there
      const T = await p.evaluate(() => { const s = getComputedStyle(document.getElementById('arrival')); return parseFloat(s.getPropertyValue('--T')); });
      for (const pct of [25, 50, 75, 100]) {
        await p.evaluate(t => { document.getAnimations().forEach(a => { a.pause(); a.currentTime = t; }); }, pct === 100 ? T - 1 : T * pct / 100);
        await p.waitForTimeout(120); await p.screenshot({ path: name(pct) });
      }
      console.log(take, size, JSON.stringify(info), 'T=' + T); await c.close();
    } }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
