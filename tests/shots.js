// Screenshot every screen at iPhone (393x852) and desktop (1440x900).
// Usage: node shots.js <tag> [outRoot] [screen-filter]
//   iterations: node shots.js v1            → design/iterations/<screen>/v1-<size>.png (full page)
//   final:      node shots.js final design/final
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const serve = require('./serve');
const ROOT = path.resolve(__dirname, '..');
const tag = process.argv[2] || 'v1', outRoot = path.resolve(ROOT, process.argv[3] || 'design/iterations'), filter = process.argv[4];
const flat = outRoot.endsWith('final');
const PORT = 8131, BASE = `http://127.0.0.1:${PORT}/`;
const STATE = { v: 2, start: '2027-05-14', checks: { 'd1-fly': 1, 'd1-hotel': 1, 'd1-harbour': 1, 'd1-dinner': 1, 'd2-epa': 1, 'd2-hagrid': 1, 'd2-fj': 1 }, trk: { bb: [1, 1, 0, 0], worlds: [1, 0, 0], spells: [1, 0, 1, 0, 0, 0], eggs: [0, 0, 0, 0, 0, 0], baby: [1, 0, 0, 0, 0, 0] }, sound: false };
const SCREENS = [
  ['today-during', '#/today', { preview: { day: 2, mins: 620 } }],
  ['today-before', '#/today', { clock: '2027-04-20T12:00:00-07:00' }],
  ['today-nodates', '#/today', { state: { ...STATE, start: null } }],
  ['chapters', '#/chapters', {}],
  ['day-1', '#/day/1', {}], ['day-2', '#/day/2', { preview: { day: 2, mins: 620 } }], ['day-3', '#/day/3', {}], ['day-4', '#/day/4', {}], ['day-5', '#/day/5', {}],
  ['wings', '#/wings', {}], ['wing-quincy', '#/wing/quincy', { unseal: true }], ['wing-staci', '#/wing/staci', { unseal: true }], ['wing-baby', '#/wing/baby', {}],
  ['trackers', '#/trackers', { clock: '2027-04-20T12:00:00-07:00' }], ['settings', '#/settings', {}],
  ['arrival', '#/today', { arrival: true }]
];
const SIZES = { iphone: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } };
function chromePath() {
  const { chromium: c } = require('playwright'); if (fs.existsSync(c.executablePath())) return undefined;
  const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  for (const d of fs.readdirSync(cache).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])) { const p = path.join(cache, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if (fs.existsSync(p)) return p; }
}
(async () => {
  const srv = await serve(ROOT, PORT); const browser = await chromium.launch({ executablePath: chromePath() });
  for (const [name, hash, o] of SCREENS) {
    if (filter && !name.startsWith(filter)) continue;
    for (const [size, opt] of Object.entries(SIZES)) {
      const c = await browser.newContext({ ...opt, timezoneId: 'America/Phoenix', serviceWorkers: 'block', reducedMotion: o.arrival ? 'no-preference' : 'reduce' });
      await c.addInitScript(([st, pv, arr]) => { localStorage.setItem('n34', JSON.stringify(st)); if (!arr) sessionStorage.setItem('n34-arrived', '1'); if (pv) sessionStorage.setItem('n34-preview', JSON.stringify(pv)); }, [o.state || STATE, o.preview || null, !!o.arrival]);
      const p = await c.newPage(); if (o.clock) await p.clock.setFixedTime(new Date(o.clock));
      await p.goto(BASE + hash); await p.waitForTimeout(o.arrival ? 300 : 700);
      if (o.unseal) { for (const b of await p.$$('[data-act="unseal"]')) await b.click(); await p.waitForTimeout(300); }
      const dir = flat ? outRoot : path.join(outRoot, name); fs.mkdirSync(dir, { recursive: true });
      const file = flat ? path.join(dir, `${name}-${size}.png`) : path.join(dir, `${tag}-${size}.png`);
      if (!o.arrival) await p.addStyleTag({ content: '#tabs{position:absolute!important}' });
      await p.screenshot({ path: file, fullPage: !o.arrival });
      await c.close();
    }
    console.log('shot', name);
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
