// Screenshots for the image pass. Usage: node shots-img.js <tag>
// → design/iterations/gallery/<tag>-{grid,byland,viewer}-<size>.png and design/iterations/cards/<tag>-{today,day2,staci,quincy}-<size>.png
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), os = require('os'); const serve = require('./serve');
const ROOT = path.resolve(__dirname, '..'), tag = process.argv[2] || 'v1', PORT = 8137, BASE = `http://127.0.0.1:${PORT}/`;
const SIZES = { iphone: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } };
const STATE = { v: 2, start: '2027-05-14', checks: { 'd2-epa': 1 }, trk: { bb: [1, 0, 0, 0], worlds: [0, 0, 0], spells: [0, 0, 0, 0, 0, 0], eggs: [0, 0, 0, 0, 0, 0], baby: [0, 0, 0, 0, 0, 0] }, sound: false };
function chromePath() { if (fs.existsSync(chromium.executablePath())) return undefined; const c = path.join(os.homedir(), 'Library/Caches/ms-playwright'); for (const d of fs.readdirSync(c).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])) { const p = path.join(c, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if (fs.existsSync(p)) return p; } }
const SHOTS = [
  ['gallery', 'grid', '#/gallery', null, true], ['gallery', 'byland', '#/gallery', async p => { await p.click('[data-m="land"]'); }, true],
  ['gallery', 'viewer', '#/gallery', async p => { await p.click('.gt >> nth=1'); }, false],
  ['cards', 'today', '#/today', null, true], ['cards', 'day2', '#/day/2', null, true], ['cards', 'staci', '#/wing/staci', null, true], ['cards', 'quincy', '#/wing/quincy', null, true]
];
(async () => {
  const srv = await serve(ROOT, PORT); const b = await chromium.launch({ executablePath: chromePath() });
  for (const [dir, name, hash, act, full] of SHOTS) for (const [size, opt] of Object.entries(SIZES)) {
    const c = await b.newContext({ ...opt, timezoneId: 'America/Phoenix', serviceWorkers: 'block', reducedMotion: 'reduce' });
    await c.addInitScript(st => { localStorage.setItem('n34', JSON.stringify(st)); sessionStorage.setItem('n34-arrived', '1'); sessionStorage.setItem('n34-preview', JSON.stringify({ day: 2, mins: 620 })); }, STATE);
    const p = await c.newPage(); await p.goto(BASE + hash); await p.waitForTimeout(700); if (act) { await act(p); await p.waitForTimeout(500); }
    if (full) { await p.addStyleTag({ content: '#tabs{position:absolute!important}' }); await p.evaluate(async () => { for (const i of document.images) { i.loading = 'eager'; } await new Promise(r => setTimeout(r, 900)); }); }
    const out = path.join(ROOT, 'design/iterations', dir); fs.mkdirSync(out, { recursive: true });
    await p.screenshot({ path: path.join(out, `${tag}-${name}-${size}.png`), fullPage: full }); await c.close();
  }
  await b.close(); srv.close(); console.log('done', tag);
})().catch(e => { console.error(e); process.exit(1); });
