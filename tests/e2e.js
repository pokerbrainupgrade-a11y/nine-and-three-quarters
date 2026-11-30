// Nine & Three-Quarters end-to-end checks. Run: cd tests && npm test
// Each check names the failure it exists to catch.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const serve = require('./serve');
const ROOT = path.resolve(__dirname, '..');
const PORT = 8130, BASE = `http://127.0.0.1:${PORT}/`;
const SIZES = { iphone: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, desktop: { viewport: { width: 1440, height: 900 } } };
const ROUTES = ['#/today', '#/chapters', '#/day/1', '#/day/2', '#/day/3', '#/day/4', '#/day/5', '#/wings', '#/wing/quincy', '#/wing/staci', '#/wing/baby', '#/gallery', '#/trackers', '#/settings'];
const PHX = 'America/Phoenix';
const SKIP_ARRIVAL = () => { try { sessionStorage.setItem('n34-arrived', '1'); } catch (e) {} };

function chromePath() {
  const def = chromium.executablePath();
  if (fs.existsSync(def)) return undefined;
  const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  const dirs = fs.readdirSync(cache).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1]);
  for (const d of dirs) { const p = path.join(cache, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if (fs.existsSync(p)) return p; }
}

const results = [];
function check(name, catches, ok, detail) { results.push({ name, catches, ok: !!ok, detail }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  → ' + JSON.stringify(detail))); }
async function settle(p, ms = 400) { await p.waitForLoadState('load'); await p.waitForTimeout(ms); }

(async () => {
  const only = process.argv[2];
  const srv = await serve(ROOT, PORT);
  const browser = await chromium.launch({ executablePath: chromePath() });
  const ctxFor = async (size, extra = {}) => { const c = await browser.newContext({ ...SIZES[size], timezoneId: PHX, serviceWorkers: 'block', ...extra }); c.setDefaultTimeout(5000); await c.addInitScript(SKIP_ARRIVAL); return c; };
  const section = async (key, label, fn) => { if (only && only !== key) return; try { await fn(); } catch (e) { check(label, 'section crashed', false, e.message.split('\n')[0]); } };

  // 1. Console clean. Catches: a JS error or failed asset on any screen at either size.
  await section('console', 'console clean', async () => { for (const size of Object.keys(SIZES)) {
    const c = await ctxFor(size); const p = await c.newPage(); const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(e.message));
    p.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errs.push(r.status() + ' ' + r.url()); });
    for (const r of ROUTES) { await p.goto(BASE + r); await settle(p, 500); await p.evaluate(() => { const s = document.scrollingElement; s.scrollTop = s.scrollHeight; }); await p.waitForTimeout(200); }
    const rendered = await p.evaluate(() => !!document.querySelector('[data-route]'));
    check(`console clean · ${size}`, 'JS errors or 404s on any screen', errs.length === 0 && rendered, { errs: errs.slice(0, 5), rendered });
    await c.close();
  } });

  // 2. Persistence. Catches: check-offs, tracker ticks or the start date lost on reload.
  await section('persist', 'data survives reload', async () => {
    const c = await ctxFor('iphone'); const p = await c.newPage();
    await p.goto(BASE + '#/settings'); await settle(p);
    await p.fill('[data-testid="start-date"]', '2027-05-14'); await p.click('[data-act="save-dates"]');
    await p.goto(BASE + '#/day/2'); await settle(p);
    await p.click('[data-act="check"][data-id="d2-hagrid"]');
    await p.goto(BASE + '#/trackers'); await settle(p);
    await p.click('[data-act="trk"][data-grp="bb"][data-i="2"]');
    await p.reload(); await settle(p);
    const trk = await p.getAttribute('[data-act="trk"][data-grp="bb"][data-i="2"]', 'aria-pressed');
    await p.goto(BASE + '#/day/2'); await settle(p);
    const stop = await p.getAttribute('[data-act="check"][data-id="d2-hagrid"]', 'aria-pressed');
    await p.goto(BASE + '#/settings'); await settle(p);
    const date = await p.inputValue('[data-testid="start-date"]');
    check('data survives reload', 'check-offs / tracker ticks / dates not persisted', stop === 'true' && trk === 'true' && date === '2027-05-14', { stop, trk, date });
    await c.close();
  });

  // 3. Migration. Catches: ticks already saved on our phones (old key) being dropped by the new version.
  await section('migrate', 'old tracker data migrates', async () => {
    const c = await ctxFor('iphone'); await c.addInitScript(() => { if (!localStorage.getItem('n34')) localStorage.setItem('hogwarts-companion-trackers', JSON.stringify({ bb: [1, 0, 0, 1], worlds: [0, 1, 0], spells: [1, 0, 0, 0, 0, 1], eggs: [0, 0, 1, 0, 0, 0] })); });
    const p = await c.newPage(); await p.goto(BASE + '#/trackers'); await settle(p);
    const got = await p.evaluate(() => ['bb:0', 'bb:3', 'worlds:1', 'spells:5', 'eggs:2', 'bb:1'].map(k => { const [g, i] = k.split(':'); const el = document.querySelector(`[data-act="trk"][data-grp="${g}"][data-i="${i}"]`); return el && el.getAttribute('aria-pressed'); }));
    const stored = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('n34')).trk.bb.join(''); } catch (e) { return null; } });
    check('old tracker data migrates', 'storage key change drops saved ticks', got.join() === 'true,true,true,true,true,false' && stored === '1001', { got, stored });
    await c.close();
  });

  // 4. Today logic in park time. Catches: using the phone's Phoenix clock instead of Orlando's (3 h ahead in May).
  await section('today', 'today logic', async () => {
    const cases = [['20:00 Phoenix May 15', '2027-05-15T20:00:00-07:00', '2'], ['23:59 Phoenix May 15', '2027-05-15T23:59:00-07:00', '3'], ['00:01 Phoenix May 16', '2027-05-16T00:01:00-07:00', '3']];
    for (const [label, iso, want] of cases) {
      const c = await ctxFor('iphone'); await c.addInitScript(() => localStorage.setItem('n34', JSON.stringify({ v: 2, start: '2027-05-14', checks: {}, trk: { bb: [0, 0, 0, 0], worlds: [0, 0, 0], spells: [0, 0, 0, 0, 0, 0], eggs: [0, 0, 0, 0, 0, 0], baby: [0, 0, 0, 0, 0, 0] }, sound: false })));
      const p = await c.newPage(); await p.clock.setFixedTime(new Date(iso));
      await p.goto(BASE); await settle(p);
      const day = await p.getAttribute('[data-testid="today-day"]', 'data-day').catch(() => null);
      const nowNext = await p.locator('[data-testid="now-next"]').count();
      check(`today = Day ${want} at ${label}`, 'wrong trip day near midnight in park time', day === want && nowNext === 1, { day, nowNext });
      await c.close();
    }
    // Countdown: same number on Today and Trackers, counted in Orlando days.
    const c = await ctxFor('iphone'); await c.addInitScript(() => localStorage.setItem('n34', JSON.stringify({ v: 2, start: '2027-05-14', checks: {}, trk: { bb: [0, 0, 0, 0], worlds: [0, 0, 0], spells: [0, 0, 0, 0, 0, 0], eggs: [0, 0, 0, 0, 0, 0], baby: [0, 0, 0, 0, 0, 0] }, sound: false })));
    const p = await c.newPage(); await p.clock.setFixedTime(new Date('2027-05-10T22:30:00-07:00')); // already May 11 in Orlando → 3 days
    await p.goto(BASE + '#/today'); await settle(p); const a = await p.getAttribute('[data-testid="countdown"]', 'data-days').catch(() => null);
    await p.goto(BASE + '#/trackers'); await settle(p); const b = await p.getAttribute('[data-testid="countdown"]', 'data-days').catch(() => null);
    check('countdown consistent + park-time', 'Today and Trackers disagree, or count in Phoenix days', a === '3' && b === '3', { today: a, trackers: b });
    await c.close();
  });

  // 5. Reduced motion. Catches: animations or the particle loop still running when the phone asks for less motion.
  await section('motion', 'reduced motion = no animation', async () => {
    const c = await ctxFor('iphone', { reducedMotion: 'reduce' }); const p = await c.newPage(); const bad = {};
    for (const r of ['#/today', '#/day/2', '#/wing/staci', '#/trackers']) {
      await p.goto(BASE + r); await settle(p, 1200);
      const n = await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
      const loop = await p.evaluate(() => !!(window.N34 && window.N34.magicRunning()));
      if (n || loop) bad[r] = { animations: n, particleLoop: loop };
    }
    // Arrival transition must be skipped entirely under reduced motion.
    const c2 = await browser.newContext({ ...SIZES.iphone, timezoneId: PHX, serviceWorkers: 'block', reducedMotion: 'reduce' }); const p2 = await c2.newPage();
    await p2.goto(BASE); await settle(p2, 300); const arr = await p2.locator('[data-testid="arrival"]').count();
    // Reduced motion: the wall still shows, nothing animates while it waits, and the tap is a soft fade with no brick movement.
    await p2.waitForFunction(() => window.N34 && N34.barrier() && N34.barrier().mode() !== 'loading', null, { timeout: 12000 });
    const idle = await p2.evaluate(() => document.getAnimations().length);
    await p2.click('[data-testid="arrival"]'); await p2.waitForTimeout(120);
    const moving = await p2.evaluate(() => (N34.barrier() ? N34.barrier().moved() : 0) + [...document.querySelectorAll('#arrival .bk')].filter(b => getComputedStyle(b).transform !== 'none' || getComputedStyle(b).animationName !== 'none').length);
    await p2.waitForTimeout(700); const left = await p2.locator('[data-testid="arrival"]').count();
    check('reduced motion = no animation', 'motion ignores prefers-reduced-motion', !Object.keys(bad).length && arr === 1 && idle === 0 && moving === 0 && left === 0, { bad, wallShown: arr, animationsWhileWaiting: idle, bricksMovingAfterTap: moving, wallLeft: left });
    await c.close(); await c2.close();
  });

  // 6. Brick doorway (3D, with the flat wall as fallback). Catches: the wall opening by itself, a tap not starting it,
  // a second tap not skipping, the wall coming back in the same session, too many bricks, a broken fallback.
  const WALL_READY = () => window.N34 && N34.barrier() && N34.barrier().mode() !== 'loading';
  const NO_GL = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); }; };
  await section('arrival', 'brick doorway', async () => {
    const c = await browser.newContext({ ...SIZES.iphone, timezoneId: PHX, serviceWorkers: 'block' }); const p = await c.newPage();
    const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE); await p.waitForFunction(WALL_READY, null, { timeout: 12000 });
    const w = await p.evaluate(() => ({ shown: document.querySelectorAll('[data-testid="arrival"]').length, mode: N34.barrier().mode(), ...N34.barrier().info(), home: !!document.querySelector('[data-route="today"]') }));
    await p.waitForTimeout(6400); // nobody taps: the hint brightens, the wall stays shut
    const waited = await p.evaluate(() => { const a = document.getElementById('arrival'); return { stillShut: !!a && !a.classList.contains('open') && N34.barrier().moved() === 0, nudged: !!a && a.classList.contains('nudge') }; });
    await p.mouse.click(150, 600); await p.waitForTimeout(700);
    const opening = await p.evaluate(() => ({ open: document.getElementById('arrival').classList.contains('open'), turning: N34.barrier().moved() }));
    await p.mouse.click(150, 600); await p.waitForTimeout(450); // second tap skips to the end
    const skipped = await p.locator('[data-testid="arrival"]').count();
    await p.reload(); await settle(p, 500); const again = await p.locator('[data-testid="arrival"]').count();
    // Left alone after one tap, a fresh session runs to the end and clears itself.
    const c2 = await browser.newContext({ ...SIZES.iphone, timezoneId: PHX, serviceWorkers: 'block' }); const q = await c2.newPage(); await q.goto(BASE); await q.waitForFunction(WALL_READY, null, { timeout: 12000 });
    await q.mouse.click(200, 500); await q.waitForTimeout(4300); const ended = await q.locator('[data-testid="arrival"]').count();
    const ok = w.shown === 1 && w.mode === '3d' && w.home && w.bricks > 100 && w.bricks <= 160 && w.arch > 20 && waited.stillShut && waited.nudged && opening.open && opening.turning > 0 && skipped === 0 && again === 0 && ended === 0 && errs.length === 0;
    check('brick doorway (3D): waits, opens on tap, second tap skips, once per session', 'wall opens by itself, ignores taps, traps the user, or returns in the same session', ok, { ...w, ...waited, ...opening, goneAfterSecondTap: skipped === 0, shownAgain: again, clearedItself: ended === 0, errs: errs.slice(0, 3) });
    await c.close(); await c2.close();
  });

  // 6b. Fallback. Catches: a device where 3D can't start getting a blank screen or an error instead of the flat wall.
  await section('fallback', 'flat fallback', async () => {
    const c = await browser.newContext({ ...SIZES.iphone, timezoneId: PHX, serviceWorkers: 'block' }); await c.addInitScript(NO_GL); const p = await c.newPage();
    const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE); await p.waitForFunction(WALL_READY, null, { timeout: 12000 });
    const w = await p.evaluate(() => ({ mode: N34.barrier().mode(), bricks: document.querySelectorAll('#arrival .bk').length, canvas: document.querySelectorAll('#arrival canvas').length }));
    await p.mouse.click(150, 600); await p.waitForTimeout(400);
    const folding = await p.evaluate(() => [...document.querySelectorAll('#arrival .bk.a')].filter(b => getComputedStyle(b).transform !== 'none').length);
    await p.waitForTimeout(3700); const ended = await p.locator('[data-testid="arrival"]').count();
    check('flat fallback when 3D is unavailable', 'no WebGL = blank arrival or an error', w.mode === 'flat' && w.bricks > 100 && w.canvas === 0 && folding > 0 && ended === 0 && errs.length === 0, { ...w, folding, clearedItself: ended === 0, errs: errs.slice(0, 3) });
    await c.close();
  });

  // 7. Tap targets. Catches: controls under 44px on the phone.
  await section('targets', 'tap targets ≥ 44px', async () => {
    const c = await ctxFor('iphone'); const p = await c.newPage(); const small = [];
    for (const r of ROUTES) {
      await p.goto(BASE + r); await settle(p, 300);
      small.push(...await p.evaluate(r => [...document.querySelectorAll('#app a[href], #app button, #app [data-act], #app input')].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.height && (b.width < 44 || b.height < 44); }).map(e => r + ' ' + (e.dataset.act || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)), r));
    }
    check('tap targets ≥ 44px', 'controls too small to hit in the park', small.length === 0, small.slice(0, 8));
    await c.close();
  });

  // 9. Gallery. Catches: filters, full-screen view, swipe or credit lines not working at phone size.
  await section('gallery', 'gallery works', async () => {
    const c = await ctxFor('iphone'); const p = await c.newPage(); await p.goto(BASE + '#/gallery'); await settle(p, 600);
    const total = await p.evaluate(() => { const j = window.N34.images().slots; return Object.values(j).reduce((n, s) => n + (s.photo ? 1 : 0) + (s.art ? 1 : 0), 0); });
    const tiles = await p.locator('.gt').count();
    await p.click('[data-m="land"]'); const heads = await p.locator('.gh').count();
    await p.click('[data-m="art"]'); const artOnly = await p.evaluate(() => [...document.querySelectorAll('.gt')].every(t => t.querySelector('.badge')) && document.querySelectorAll('.gt').length);
    await p.click('[data-m="all"]'); await p.click('.gt >> nth=0'); await p.waitForTimeout(300);
    const open = await p.locator('#viewer').count(), cap = (await p.locator('.vt').innerText()).trim(), credit = (await p.locator('[data-testid="vcredit"]').innerText()).trim();
    const c1 = await p.locator('[data-testid="vcount"]').innerText(); await p.click('[data-act="vnext"]'); const c2 = await p.locator('[data-testid="vcount"]').innerText();
    await p.evaluate(() => { const v = document.getElementById('viewer'); v.ontouchstart({ touches: [{ clientX: 320 }] }); v.ontouchend({ changedTouches: [{ clientX: 80 }] }); }); // swipe left
    const c3 = await p.locator('[data-testid="vcount"]').innerText();
    await p.evaluate(() => { const v = document.getElementById('viewer'); v.ontouchstart({ touches: [{ clientX: 80 }] }); v.ontouchend({ changedTouches: [{ clientX: 320 }] }); }); // swipe right
    const c4 = await p.locator('[data-testid="vcount"]').innerText();
    const loaded = await p.evaluate(() => { const i = document.querySelector('[data-testid="vimg"]'); return i.decode().then(() => i.naturalWidth > 0, () => false); });
    await p.click('[data-act="vclose"]'); const closed = await p.locator('#viewer').count();
    const ok = total > 0 && tiles === total && heads >= 2 && artOnly > 0 && open === 1 && cap.length > 3 && credit.length > 8 && c1 !== c2 && c2 !== c3 && c4 === c2 && loaded && closed === 0;
    check('gallery: filters, viewer, swipe, credits', 'Gallery unusable on a phone', ok, { total, tiles, heads, artOnly, open, cap, credit, c1, c2, c3, c4, loaded, closed });
    await c.close();
  });

  // 10. Pictures. Catches: a broken image anywhere, a card pointing at a slot that doesn't exist, a shown image with no credit entry.
  await section('images', 'pictures intact', async () => {
    const c = await ctxFor('iphone'); const p = await c.newPage(); const bad = [];
    for (const r of ROUTES) {
      await p.goto(BASE + r); await settle(p, 400);
      await p.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
      bad.push(...await p.evaluate(r => [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => r + ' ' + i.getAttribute('src')), r));
    }
    const data = await p.evaluate(() => {
      const slots = window.N34.images().slots, ids = []; DAYS.forEach(d => { ids.push(d.img); d.stops.forEach(s => ids.push(s.img)); });
      Object.values(WINGS).forEach(w => w.blocks.forEach(b => { if (b.img) ids.push(b.img); (b.items || []).forEach(x => { if (x && x.img) ids.push(x.img); }); }));
      const unknown = ids.filter(i => !i || !slots[i]);
      const nocredit = Object.entries(slots).flatMap(([k, s]) => [s.photo && !(s.photo.source && s.photo.license && s.photo.author) ? k + '.photo' : null, s.art && !s.art.credit ? k + '.art' : null]).filter(Boolean);
      const empty = Object.entries(slots).filter(([k, s]) => !s.photo && !s.art).map(([k]) => k);
      return { linked: ids.length, unknown, nocredit, empty };
    });
    // The app hides a failed picture behind a fallback tile, so ask for every file by name too.
    const missing = await p.evaluate(async () => { const out = []; for (const [k, s] of Object.entries(window.N34.images().slots)) for (const kind of ['photo', 'art']) if (s[kind]) for (const f of ['file', 'mid', 'thumb', 'grid']) { const r = await fetch(s[kind][f], { method: 'HEAD' }).catch(() => null); if (!r || !r.ok) out.push(s[kind][f]); } return out; });
    const tiles = await p.evaluate(() => document.querySelectorAll('#view .nopic').length); data.missing = missing; data.fallbackTilesOnLastPage = tiles;
    check('pictures: none broken, every slot known and credited', 'broken images or uncredited pictures', bad.length === 0 && data.unknown.length === 0 && data.nocredit.length === 0 && missing.length === 0, { broken: bad.slice(0, 5), ...data });
    await c.close();
  });

  // 8. Offline after first visit. Catches: blank app or missing images with no signal.
  await section('offline', 'works offline after first visit', async () => {
    const c = await browser.newContext({ ...SIZES.iphone, timezoneId: PHX }); await c.addInitScript(SKIP_ARRIVAL); const p = await c.newPage();
    await p.goto(BASE); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500);
    await p.reload(); await p.waitForTimeout(800); // now controlled by the worker
    await c.setOffline(true); const bad = {};
    for (const r of ROUTES) {
      try {
        await p.goto(BASE + r); await p.reload(); await settle(p, 700);
        const st = await p.evaluate(async () => {
          const imgs = [...document.images].map(i => i.currentSrc || i.src);
          const uncached = []; for (const s of imgs) if (!(await caches.match(s))) uncached.push(s);
          for (const f of ['assets/barrier3d.js?v=' + N34.version, 'assets/vendor/three-0.160.0.module.min.js', 'assets/barrier/brick-color.webp?v=' + N34.version, 'assets/barrier/brick-normal.webp?v=' + N34.version, 'assets/barrier/brick-rough.webp?v=' + N34.version]) if (!(await caches.match(new URL(f, location.href).href))) uncached.push(f);
          return { route: !!document.querySelector('[data-route]'), broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src).concat(uncached) };
        });
        if (!st.route || st.broken.length) bad[r] = st;
      } catch (e) { bad[r] = e.message.split('\n')[0]; }
    }
    check('works offline after first visit', 'no signal in the park = blank app or broken images', !Object.keys(bad).length, bad);
    await c.close();
  });

  await browser.close(); srv.close();
  const failed = results.filter(r => !r.ok).length;
  fs.writeFileSync(path.join(__dirname, 'last-run.json'), JSON.stringify({ at: new Date().toISOString(), passed: results.length - failed, failed, results }, null, 2));
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
