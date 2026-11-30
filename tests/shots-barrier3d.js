// Frames of the 3D brick doorway at 0/5/10/25/50/75/100 %. Usage: node shots-barrier3d.js <tag> [outDir]
// Uses ?barrier=demo&manual=1 so each frame is drawn at an exact time (the scene is a pure function of time).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), os = require('os'); const serve = require('./serve');
const ROOT = path.resolve(__dirname, '..'), tag = process.argv[2] || 'v1', OUT = path.resolve(ROOT, process.argv[3] || 'design/iterations/barrier-3d'), PORT = 8140;
const SIZES = { iphone: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } };
function chromePath() { if (fs.existsSync(chromium.executablePath())) return undefined; const c = path.join(os.homedir(), 'Library/Caches/ms-playwright'); for (const d of fs.readdirSync(c).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])) { const p = path.join(c, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if (fs.existsSync(p)) return p; } }
(async () => {
  const srv = await serve(ROOT, PORT); const b = await chromium.launch({ executablePath: chromePath(), args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); fs.mkdirSync(OUT, { recursive: true });
  for (const [size, opt] of Object.entries(SIZES)) {
    const c = await b.newContext({ ...opt, timezoneId: 'America/Phoenix', serviceWorkers: 'block' }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://127.0.0.1:${PORT}/?barrier=demo&manual=1`);
    await p.waitForFunction(() => window.N34 && N34.barrier() && N34.barrier().mode() !== 'loading', null, { timeout: 15000 });
    const info = await p.evaluate(() => ({ mode: N34.barrier().mode(), ...N34.barrier().info(), T: N34.barrier().total }));
    const name = pct => path.join(OUT, `${tag}-${size}-${String(pct).padStart(3, '0')}.png`);
    await p.waitForTimeout(300); await p.screenshot({ path: name(0) });
    const vp = opt.viewport; await p.mouse.click(vp.width * 0.42, vp.height * 0.74);
    for (const pct of [5, 10, 25, 50, 75, 100]) {
      await p.evaluate(([t, T]) => { N34.barrier().seek(t); document.getAnimations().forEach(a => { a.pause(); a.currentTime = Math.min(t, T - 1); }); }, [pct === 100 ? info.T : info.T * pct / 100, info.T]);
      await p.waitForTimeout(150); await p.screenshot({ path: name(pct) });
    }
    console.log(size, JSON.stringify(info), 'errors', JSON.stringify(errs)); await c.close();
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
