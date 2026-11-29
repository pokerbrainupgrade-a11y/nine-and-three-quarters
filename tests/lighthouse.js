// Lighthouse mobile audit of key screens. Run: cd tests && npm run lighthouse
// Targets: performance ≥ 80, accessibility ≥ 95.
const fs = require('fs'), path = require('path'), os = require('os');
const serve = require('./serve');
const ROOT = path.resolve(__dirname, '..');
const PORT = 8132, BASE = `http://127.0.0.1:${PORT}/`;
const PAGES = ['#/today', '#/day/2', '#/wing/staci', '#/gallery', '#/trackers', '#/settings'];
function chromePath() {
  const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  for (const d of fs.readdirSync(cache).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])) { const p = path.join(cache, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if (fs.existsSync(p)) return p; }
}
(async () => {
  const lighthouse = (await import('lighthouse')).default;
  const chromeLauncher = await import('chrome-launcher');
  const srv = await serve(ROOT, PORT);
  const chrome = await chromeLauncher.launch({ chromePath: chromePath(), chromeFlags: ['--headless=new'] });
  const rows = []; let fail = 0;
  for (const pg of PAGES) {
    // The arrival transition is once per session; pass ?noarrive so the audit measures the page itself.
    const r = await lighthouse(BASE + '?noarrive=1' + pg, { port: chrome.port, output: 'json', onlyCategories: ['performance', 'accessibility', 'best-practices'], formFactor: 'mobile', screenEmulation: { mobile: true, width: 393, height: 852, deviceScaleFactor: 3 } });
    const c = r.lhr.categories, perf = Math.round(c.performance.score * 100), a11y = Math.round(c.accessibility.score * 100), bp = Math.round(c['best-practices'].score * 100);
    const failing = Object.values(r.lhr.audits).filter(a => a.score !== null && a.score < 1 && (r.lhr.categories.accessibility.auditRefs.some(x => x.id === a.id))).map(a => a.id);
    const ok = perf >= 80 && a11y >= 95; if (!ok) fail++;
    rows.push({ page: pg, performance: perf, accessibility: a11y, bestPractices: bp, lcp: r.lhr.audits['largest-contentful-paint'].displayValue, a11yIssues: failing, ok });
    console.log((ok ? 'PASS ' : 'FAIL ') + pg + `  perf ${perf} · a11y ${a11y} · bp ${bp}` + (failing.length ? '  a11y issues: ' + failing.join(', ') : ''));
  }
  await chrome.kill(); srv.close();
  fs.writeFileSync(path.join(__dirname, 'lighthouse-last.json'), JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
