/* Nine & Three-Quarters — app engine (Spellbook). Content lives in assets/data.js. */
'use strict';
(function () {
var VERSION = '2.2.0';
var KEY = 'n34', OLD_KEY = 'hogwarts-companion-trackers';
var TRK_SIZES = { bb: 4, worlds: 3, spells: 6, eggs: 6, baby: 6 };
var IMG = { slots: {} }; // loaded at boot from assets/img/credits.json: files, captions, credits per slot id

/* ---------- storage (with migration from the v1 key) ---------- */
function blankTrk() { var t = {}; Object.keys(TRK_SIZES).forEach(function (g) { t[g] = new Array(TRK_SIZES[g]).fill(0); }); return t; }
function load() {
  var s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!s || typeof s !== 'object') {
    s = { v: 2, start: null, checks: {}, trk: blankTrk(), sound: false };
    try { // v1 saved only tracker ticks: { bb:[4], worlds:[3], spells:[6], eggs:[6] }
      var old = JSON.parse(localStorage.getItem(OLD_KEY));
      if (old) ['bb', 'worlds', 'spells', 'eggs'].forEach(function (g) { if (Array.isArray(old[g])) old[g].forEach(function (v, i) { if (i < TRK_SIZES[g]) s.trk[g][i] = v ? 1 : 0; }); });
    } catch (e) {}
    save(s); // the old key is left in place on purpose, so an older app version still finds it
  }
  var b = blankTrk(); s.trk = s.trk || {};
  Object.keys(b).forEach(function (g) { if (!Array.isArray(s.trk[g])) s.trk[g] = b[g]; while (s.trk[g].length < TRK_SIZES[g]) s.trk[g].push(0); });
  s.checks = s.checks || {};
  return s;
}
function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s || S)); } catch (e) {} }
var S = load();

/* ---------- time: everything is judged on the park's clock ---------- */
var fmt = new Intl.DateTimeFormat('en-CA', { timeZone: META.parkTimeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function parkNow(d) {
  var p = {}; fmt.formatToParts(d || new Date()).forEach(function (x) { p[x.type] = x.value; });
  return { date: p.year + '-' + p.month + '-' + p.day, mins: (+p.hour % 24) * 60 + (+p.minute) };
}
function dayNum(iso) { var a = iso.split('-'); return Date.UTC(+a[0], +a[1] - 1, +a[2]) / 864e5; }
function preview() { try { return JSON.parse(sessionStorage.getItem('n34-preview')); } catch (e) { return null; } }
function status() {
  var pv = preview();
  if (pv) return { mode: 'during', idx: pv.day - 1, day: DAYS[pv.day - 1], mins: pv.mins, preview: true };
  if (!S.start) return { mode: 'nodates' };
  var p = parkNow(), i = dayNum(p.date) - dayNum(S.start);
  if (i < 0) return { mode: 'before', days: -i };
  if (i < DAYS.length) return { mode: 'during', idx: i, day: DAYS[i], mins: p.mins };
  return { mode: 'after' };
}
function nowNext(day, mins) {
  var cur = null, next = null;
  for (var k = 0; k < day.stops.length; k++) { if (day.stops[k].at <= mins) cur = day.stops[k]; else { next = day.stops[k]; break; } }
  return { cur: cur, next: next };
}
function inWords(m) { if (m < 1) return 'now'; var h = Math.floor(m / 60), r = m % 60; return (h ? h + ' h ' : '') + (r ? r + ' m' : '').trim(); }
function clock(m) { var h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + ':' + (mm < 10 ? '0' : '') + mm + (h < 12 ? ' AM' : ' PM'); }
function fmtDate(iso, add) { var d = new Date((dayNum(iso) + (add || 0)) * 864e5); return d.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }); }

/* ---------- helpers ---------- */
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function rm() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
function doneCount(day) { return day.stops.filter(function (s) { return S.checks[s.id]; }).length; }
var BOX = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 4 C9 3 18 3.5 25 3 C25.5 10 25 18 25.5 25 C17 25.5 9 24.8 3 25.3 C2.6 17 3.2 10 3 4 Z" fill="rgba(255,250,235,.5)" stroke="#6e4b2c" stroke-width="1.6"/><path class="tick" d="M6 14 C8 16 10 19 11 21 C14 14 19 8 26 2" fill="none" stroke="#8f1d1c" stroke-width="2.8" stroke-linecap="round"/></svg>';
var GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>';
var SPRIG = '<svg class="sprig" width="150" height="16" viewBox="0 0 150 16" fill="none" stroke="#6e4b2c" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M4 8 H62 M88 8 H146"/><path d="M75 2 C70 6 70 10 75 14 C80 10 80 6 75 2 Z" fill="#4e6a3b" stroke="none"/><path d="M62 8 C66 4 70 5 72 8 M88 8 C84 4 80 5 78 8 M62 8 C66 12 70 11 72 8 M88 8 C84 12 80 11 78 8"/></svg>';

/* Original heraldic crests drawn for this app: house colours and beasts. */
var SHIELD = 'M8 6 H92 V56 C92 88 68 104 50 114 C32 104 8 88 8 56 Z', cid = 0;
function crest(house, size) {
  var id = 'c' + (cid++), rim = '#e8c27a', inner;
  if (house === 'sly') inner = '<path d="' + SHIELD + '" fill="#1a472a"/>'
    + '<path d="M66 30 C44 22 30 38 46 48 C62 58 70 70 54 82 C46 88 36 86 32 80" fill="none" stroke="#c7ced8" stroke-width="7" stroke-linecap="round"/>'
    + '<path d="M60 24 L74 27 L76 33 L63 36 Z" fill="#c7ced8"/><circle cx="70" cy="29.5" r="1.4" fill="#0b2c1a"/>'
    + '<path d="M76 30 L82 28 M76 30 L82 33" stroke="#9e1b24" stroke-width="1.3" stroke-linecap="round"/>';
  else if (house === 'huf') inner = '<path d="' + SHIELD + '" fill="#ecb939"/>'
    + '<ellipse cx="50" cy="62" rx="22" ry="20" fill="#f7efd9"/><circle cx="33" cy="46" r="6.5" fill="#f7efd9"/><circle cx="67" cy="46" r="6.5" fill="#f7efd9"/>'
    + '<circle cx="33" cy="46" r="3" fill="#1c1917"/><circle cx="67" cy="46" r="3" fill="#1c1917"/>'
    + '<rect x="35" y="42" width="9" height="34" rx="4.5" fill="#1c1917" transform="rotate(-10 39 59)"/><rect x="56" y="42" width="9" height="34" rx="4.5" fill="#1c1917" transform="rotate(10 61 59)"/>'
    + '<ellipse cx="50" cy="77" rx="5.5" ry="4" fill="#1c1917"/>';
  else inner = '<clipPath id="k' + id + '"><path d="' + SHIELD + '"/></clipPath><g clip-path="url(#k' + id + ')">'
    + '<rect width="50" height="60" fill="#7f1d1d"/><rect x="50" width="50" height="60" fill="#1a472a"/><rect y="60" width="50" height="60" fill="#d9a62e"/><rect x="50" y="60" width="50" height="60" fill="#1f2f5c"/></g>'
    + '<path d="M8 60 H92 M50 6 V114" stroke="' + rim + '" stroke-width="3"/><circle cx="50" cy="60" r="17" fill="#f4ecd8" stroke="' + rim + '" stroke-width="3"/>'
    + '<text x="50" y="69" text-anchor="middle" font-family="Almendra, serif" font-size="26" fill="#2b1e15">?</text>';
  return '<svg viewBox="0 0 100 120" width="' + size + '" height="' + Math.round(size * 1.2) + '" aria-hidden="true">'
    + '<defs><radialGradient id="g' + id + '" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>'
    + inner + '<path d="' + SHIELD + '" fill="url(#g' + id + ')" opacity=".5"/><path d="' + SHIELD + '" fill="none" stroke="' + rim + '" stroke-width="4"/></svg>';
}
/* ---------- images: every picture is looked up by slot id; a missing one gets a themed tile ---------- */
var LANDS = { hogsmeade: 'Hogsmeade', diagon: 'Diagon Alley', ministry: 'Ministry of Magic', epic: 'Epic Universe', portofino: 'Portofino Bay', citywalk: 'CityWalk', travel: 'On the way', wing: 'The Wings' };
function chosen(id) {
  var sl = IMG.slots[id]; if (!sl) return null;
  var k = sl.pick && sl[sl.pick] ? sl.pick : sl.photo ? 'photo' : sl.art ? 'art' : null;
  return k ? { key: id + '.' + k, id: id, k: k, s: sl, v: sl[k] } : null;
}
var NOPIC = '<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="#6e4b2c" stroke-width="1.4" stroke-linecap="round"><path d="M12 46 C22 40 26 30 30 14 C34 30 38 40 48 46"/><path d="M30 14 V50 M21 34 C25 34 28 32 30 29 M39 34 C35 34 32 32 30 29 M17 43 C23 43 27 41 30 37 M43 43 C37 43 33 41 30 37"/></g><circle cx="30" cy="11" r="2.4" fill="#8f1d1c"/></svg>';
function pic(id, shape, cap) { // shape: hero | band | snap
  var c = chosen(id), title = (IMG.slots[id] || {}).title || cap || '';
  if (!c) return shape === 'hero' ? '<figure class="plate"><div class="nopic">' + NOPIC + '</div><figcaption>' + esc(cap || title) + '</figcaption></figure>' : '<span class="' + shape + ' nopic" role="img" aria-label="No picture yet">' + NOPIC + '</span>';
  var small = shape === 'snap', v = c.v;
  var img = '<img class="' + c.k + '" src="' + esc(small ? v.thumb : v.mid) + '" alt="" width="' + (small ? 400 : v.mw) + '" height="' + (small ? 400 : v.mh) + '" loading="lazy" decoding="async">';
  var btn = '<button type="button" class="' + (shape === 'hero' ? 'pz' : shape) + '" data-act="view" data-key="' + c.key + '" aria-label="Open picture: ' + esc(v.caption || title) + '">' + img + '</button>';
  return shape === 'hero' ? '<figure class="plate">' + btn + '<figcaption>' + esc(cap || title) + '</figcaption></figure>' : btn;
}
function allPics() {
  var out = []; Object.keys(IMG.slots).forEach(function (id) { var sl = IMG.slots[id]; ['photo', 'art'].forEach(function (k) { if (sl[k]) out.push({ key: id + '.' + k, id: id, k: k, s: sl, v: sl[k] }); }); });
  return out;
}
function creditLine(c) {
  if (c.k === 'art') return esc(c.v.credit || 'AI art, Gemini');
  return 'Photo: ' + esc(c.v.author || 'unknown') + ' · ' + (c.v.licenseUrl ? '<a href="' + esc(c.v.licenseUrl) + '" target="_blank" rel="noopener">' + esc(c.v.license) + '</a>' : esc(c.v.license || '')) + (c.v.source ? ' · <a href="' + esc(c.v.source) + '" target="_blank" rel="noopener">source</a>' : '');
}
function checkTag(x) { return x && x.check ? '<span class="check-tag">Check before trip</span>' : ''; }
function top(back, label) { return '<div class="top"><a class="back" href="' + back + '">‹ ' + esc(label) + '</a></div>'; }

/* ---------- screens ---------- */
function todayHTML() {
  var st = status(), h = '';
  h += '<div class="ribbon"></div><header class="cover"><canvas id="dust" aria-hidden="true"></canvas><a class="gear" href="#/settings" aria-label="Settings">' + GEAR + '</a>'
    + '<div class="kick">Ex Libris · ' + esc(META.resort) + '</div><h1 class="ink">Nine <i>&amp;</i><br>Three-Quarters</h1>'
    + '<div class="by">A field book for ' + esc(META.travelers) + '</div>' + SPRIG + '</header>';
  if (st.preview) h += '<div class="preview" role="status"><span>Preview · Day ' + st.day.n + ', ' + clock(st.mins) + '</span><button type="button" data-act="end-preview">End preview</button></div>';
  if (st.mode === 'nodates') {
    h += '<section class="card">' + pic('day1', 'band') + '<div class="k"><b>Before the journey</b><span>No dates yet</span></div><h2>When do we leave?</h2>'
      + '<p>Set the first day of the trip and this page turns into a countdown, then a live guide to each day in park time.</p>'
      + '<a class="go" href="#/settings">Set the dates <span aria-hidden="true">›</span></a></section>';
  } else if (st.mode === 'before') {
    h += '<section class="card" data-testid="countdown" data-days="' + st.days + '">' + pic('day1', 'band') + '<div class="k"><b>The countdown</b><span>' + fmtDate(S.start) + '</span></div>'
      + '<div class="cd"><span class="big">' + st.days + '</span><small>' + (st.days === 1 ? 'sleep until the platform' : 'sleeps until the platform') + '</small></div>'
      + '<a class="go" href="#/day/1">Read Chapter I: ' + esc(DAYS[0].name) + ' <span aria-hidden="true">›</span></a></section>';
  } else if (st.mode === 'during') {
    var d = st.day, nn = nowNext(d, st.mins), upNext = false;
    if (nn.cur && S.checks[nn.cur.id] && nn.next) { upNext = true; } // current stop already ticked: look ahead
    h += '<section class="card" data-testid="today-day" data-day="' + d.id + '">' + pic((upNext ? nn.next.img : nn.cur ? nn.cur.img : d.img), 'band') + '<div class="k"><b>' + (upNext ? 'Up next' : nn.cur ? 'This very moment' : 'Good morning') + '</b><span>Ch. ' + d.n + ' · ' + esc(d.name) + '</span></div>'
      + '<div data-testid="now-next">';
    if (upNext) { h += '<h2>' + esc(nn.next.title) + '</h2><p>' + clock(nn.next.at) + ', in ' + inWords(nn.next.at - st.mins) + '. ' + esc(nn.next.note) + '</p>'; nn = { cur: nn.next, next: d.stops[d.stops.indexOf(nn.next) + 1] }; }
    else if (nn.cur) h +='<h2>' + esc(nn.cur.title) + '</h2><p>' + esc(nn.cur.note) + '</p>';
    else h += '<h2>' + esc(d.name) + ' today</h2><p>' + esc(d.lede) + '</p>';
    if (nn.next) h += '<div class="nx"><div><span class="lab">' + (nn.cur ? 'Then' : 'First up') + '</span>' + esc(nn.next.title) + '</div><div style="text-align:right"><span class="lab">' + clock(nn.next.at) + '</span><b>in ' + inWords(nn.next.at - st.mins) + '</b></div></div>';
    else h += '<div class="nx"><div><span class="lab">Then</span>That’s the chapter. Rest up.</div></div>';
    h += '</div><a class="go" href="#/day/' + d.id + '">Open Chapter ' + d.n + ' · ' + doneCount(d) + ' of ' + d.stops.length + ' done <span aria-hidden="true">›</span></a></section>';
  } else {
    h += '<section class="card">' + pic('day5', 'band') + '<div class="k"><b>Mischief managed</b><span>The trip is over</span></div><h2>The book is full.</h2><p>Every chapter read. See what you collected in Trackers.</p><a class="go" href="#/trackers">Open the trackers <span aria-hidden="true">›</span></a></section>';
  }
  h += '<nav class="toc" aria-label="Chapters"><h2 class="disp">~ Contents ~</h2>' + tocRows(st) + '</nav>';
  h += '<div class="seals">' + Object.keys(WINGS).map(function (k) { var w = WINGS[k]; return '<a class="seal" href="#/wing/' + k + '"><span class="wx">' + crest(w.crest, 26) + '</span><span class="who">' + esc(w.who) + '</span><span class="h">' + esc(w.house) + '</span></a>'; }).join('') + '</div>';
  h += quickLinks();
  return h;
}
function tocRows(st) {
  return DAYS.map(function (d, i) {
    var on = st && st.mode === 'during' && st.idx === i, done = st && ((st.mode === 'during' && i < st.idx) || st.mode === 'after');
    var label = S.start ? fmtDate(S.start, i) : doneCount(d) + '/' + d.stops.length;
    return '<a class="ch' + (on ? ' on' : '') + (done ? ' done' : '') + '" href="#/day/' + d.id + '"' + (on ? ' aria-current="date"' : '') + '><span class="n">' + d.n + '</span><span class="t">' + esc(d.name) + '</span><span class="dots"></span><span class="pg">' + label + '</span></a>';
  }).join('');
}
function quickLinks() {
  var a = META.universalApp;
  return '<div class="links"><a class="lk" href="' + esc(a.href) + '" target="_blank" rel="noopener"><b>' + esc(a.label) + ' ↗</b><span>' + esc(a.note) + '</span></a>'
    + '<a class="lk" href="#/trackers"><b>Trackers ›</b><span>' + trkSummary() + '</span></a></div>'
    + '<p class="foot">' + (META.factsVerified ? 'Facts verified ' + META.factsVerified : 'Park facts not yet verified') + ' · <a href="#/settings">Settings</a></p>';
}
function trkSummary() { var t = S.trk; function c(g) { return t[g].filter(Boolean).length + '/' + t[g].length; } return 'Butterbeer ' + c('bb') + ' · Spells ' + c('spells'); }

function chaptersHTML() {
  var st = status();
  return top('#/today', 'Today') + '<div class="dh"><div class="kick">The five chapters</div><h1 class="ink">Contents</h1></div>'
    + '<p class="lede">' + (S.start ? 'Starting ' + fmtDate(S.start) + '. Times are suggestions in park time.' : 'No dates yet; set them in Settings. Times are suggestions in park time.') + '</p>'
    + '<nav class="toc" aria-label="Chapters">' + DAYS.map(function (d, i) {
      var on = st.mode === 'during' && st.idx === i;
      return '<a class="ch big-row' + (on ? ' on' : '') + '" href="#/day/' + d.id + '"><span class="n">' + d.n + '</span><span><span class="t">' + esc(d.name) + '</span><span class="sub">' + esc(d.place) + '</span></span><span class="pg">' + doneCount(d) + '/' + d.stops.length + '</span></a>';
    }).join('') + '</nav>' + quickLinks();
}

function dayHTML(id) {
  var d = DAYS[id - 1]; if (!d) return notFound();
  var st = status(), live = st.mode === 'during' && st.idx === id - 1, nn = live ? nowNext(d, st.mins) : {};
  var dc = doneCount(d);
  var h = top('#/chapters', 'Contents') + '<div class="ribbon" style="height:76px"></div>'
    + '<div class="dh"><div class="kick">Chapter ' + d.n + ' · ' + esc(d.place) + '</div><h1 class="ink">' + esc(d.name) + '</h1></div>'
    + '<div class="prog">' + (S.start ? '<span>' + fmtDate(S.start, id - 1) + ' ·</span>' : '') + '<span data-prog>' + dc + ' of ' + d.stops.length + ' done</span><span class="bar"><i data-bar style="width:' + Math.round(100 * dc / d.stops.length) + '%"></i></span></div>'
    + '<p class="lede drop">' + esc(d.lede) + '</p>' + pic(d.img, 'hero', 'Chapter ' + d.n + ' · ' + d.name)
    + '<div class="must"><b>Must-do</b>' + esc(d.must) + '</div><div class="steps">';
  d.stops.forEach(function (s) {
    var on = !!S.checks[s.id], cur = live && nn.cur && nn.cur.id === s.id;
    h += '<div class="st' + (on ? ' done' : '') + (cur ? ' cur' : '') + '" data-stop="' + s.id + '"><button type="button" class="bx" data-act="check" data-id="' + s.id + '" aria-pressed="' + on + '" aria-label="Done: ' + esc(s.title) + '">' + BOX + '</button>'
      + '<div>' + pic(s.img, 'snap') + '<div class="tm">' + esc(s.time) + (cur ? '<span class="nowmark">now!</span>' : '') + '</div><h2 class="sh">' + esc(s.title) + '</h2><p>' + esc(s.note) + '</p>'
      + '<div class="tags">' + (s.tags || []).map(function (t) { return '<span class="tg' + (t === 'Signature' ? ' sig' : '') + '">' + esc(t) + '</span>'; }).join('') + checkTag(s) + '</div></div></div>';
  });
  h += '</div><div class="pager">' + (id > 1 ? '<a href="#/day/' + (id - 1) + '"><span>‹ Chapter ' + DAYS[id - 2].n + '</span><b>' + esc(DAYS[id - 2].name) + '</b></a>' : '<span></span>')
    + (id < DAYS.length ? '<a class="next" href="#/day/' + (id + 1) + '"><span>Chapter ' + DAYS[id].n + ' ›</span><b>' + esc(DAYS[id].name) + '</b></a>' : '<span></span>') + '</div>';
  return h;
}

function wingsHTML() {
  return top('#/today', 'Today') + '<div class="dh"><div class="kick">Three wings · three readers</div><h1 class="ink">The Wings</h1></div>'
    + Object.keys(WINGS).map(function (k) { var w = WINGS[k];
      return '<a class="wing-card" href="#/wing/' + k + '"><span class="wx lg" style="margin:auto">' + crest(w.crest, 40) + '</span><span><h2>' + esc(w.who) + '’s Wing</h2><span class="h">' + esc(w.house) + '</span><p>' + esc(w.blurb) + '</p></span></a>'; }).join('');
}

function wingHTML(k) {
  var w = WINGS[k]; if (!w) return notFound();
  var h = top('#/wings', 'The Wings');
  w.blocks.forEach(function (b, bi) { h += block(b, w, k, bi); });
  var keys = Object.keys(WINGS), i = keys.indexOf(k);
  h += '<div class="pager"><a href="#/wing/' + keys[(i + keys.length - 1) % keys.length] + '"><span>‹ Wing</span><b>' + esc(WINGS[keys[(i + keys.length - 1) % keys.length]].who) + '</b></a><a class="next" href="#/wing/' + keys[(i + 1) % keys.length] + '"><span>Wing ›</span><b>' + esc(WINGS[keys[(i + 1) % keys.length]].who) + '</b></a></div>';
  return h;
}
function paras(list, drop) { return (list || []).map(function (p, i) { return '<p class="para' + (drop && i === 0 ? ' drop' : '') + '">' + esc(p) + '</p>'; }).join(''); }
function head(b) { return (b.kicker ? '<span class="kick">' + esc(b.kicker) + '</span>' : '') + (b.title ? '<h2 class="ink">' + esc(b.title) + '</h2>' : '') + (b.lede ? '<p class="dek">' + esc(b.lede) + '</p>' : ''); }
function block(b, w, k, bi) {
  switch (b.type) {
    case 'cover': return '<header class="wcover"><span class="wx lg" style="margin:0 auto">' + crest(w.crest, 40) + '</span><div class="kick" style="margin-top:12px">' + esc(b.kicker) + ' · for ' + esc(w.who) + '</div>'
      + '<h1 class="ink">' + esc(b.title) + ' <i>' + esc(b.em) + '</i></h1><p class="dek">' + esc(b.deck) + '</p><div class="meta">' + esc(b.meta) + '</div>' + SPRIG + '</header>' + pic(b.img, 'hero', w.who + '’s wing');
    case 'prose': return '<section class="blk">' + head(b) + paras(b.paras, b.dropcap) + (b.pull ? '<p class="pull">' + esc(b.pull) + '</p>' : '') + (b.sign ? '<p class="sign">— ' + esc(b.sign) + '</p>' : '') + '</section>';
    case 'worlds': return '<section class="blk">' + head(b) + '<div style="margin-top:12px">' + b.items.map(function (x) { return '<div class="world"><div class="n">' + x.n + '</div><div><h3>' + esc(x.t) + '</h3><div class="meta">' + esc(x.park) + ' · ' + esc(x.meta) + '</div>' + x.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></div>' + pic(x.img, 'hero', x.t); }).join('') + '</div></section>';
    case 'cards': return '<section class="blk">' + head(b) + b.items.map(function (x) { return '<article class="cardx">' + (x.img ? pic(x.img, 'band') : '') + (x.tag ? '<div class="tag">' + esc(x.tag) + '</div>' : '') + '<h3>' + esc(x.t) + '</h3>' + (x.meta ? '<div class="meta">' + esc(x.meta) + '</div>' : '') + '<p>' + esc(x.body) + '</p>'
      + (x.order ? '<p class="note order"><b>Order</b>' + esc(x.order) + '</p>' : '') + (x.note ? '<p class="note">' + esc(x.note) + '</p>' : '') + checkTag(x) + '</article>'; }).join('') + (b.foot ? '<p class="footnote">' + esc(b.foot) + '</p>' : '') + '</section>';
    case 'list': return '<section class="blk">' + head(b) + '<div class="lst">' + b.items.map(function (x) { return '<div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' + checkTag(b) + '</section>';
    case 'plates': return '<section class="blk">' + head(b) + b.items.map(function (x) { return '<article class="cardx platecard">' + pic(x.img, 'band') + '<span class="num">' + x.n + '</span><h3>' + esc(x.t) + '</h3><div class="meta">' + esc(x.place) + '</div><p>' + esc(x.body) + '</p></article>'; }).join('') + '</section>';
    case 'tips': return '<section class="blk">' + head(b) + '<div style="margin-top:8px">' + b.items.map(function (x) { return '<div class="tip">' + (x.img ? pic(x.img, 'snap') : '') + '<h3>' + esc(x.t) + '</h3><p>' + esc(x.body) + '</p>' + checkTag(x) + '</div>'; }).join('') + '</div>' + (k === 'baby' ? '<p class="footnote"><a href="#/trackers" style="display:inline-flex;min-height:44px;align-items:center">Tick off the baby’s firsts in Trackers ›</a></p>' : '') + '</section>';
    case 'letter': return '<section class="blk">' + head({ kicker: b.kicker }) + '<div class="letter sealed" id="letter-' + k + '">'
      + '<h2 class="disp" style="text-align:center;font-size:28px">' + esc(b.title) + '</h2><div class="from">' + esc(b.from) + '</div>'
      + '<button type="button" class="unseal" data-act="unseal" data-k="' + k + '" aria-expanded="false" aria-controls="letter-body-' + k + '"><span class="wx lg">' + crest(b.seal, 36) + '</span><span>Break the seal</span></button>'
      + '<div class="body" id="letter-body-' + k + '">' + paras(b.paras) + (b.poem ? '<p class="poem">' + b.poem.map(esc).join('<br>') + '</p>' : '') + paras(b.after) + '<p class="sign">— ' + esc(b.sign) + '</p></div></div></section>';
    case 'quote': return '<section class="quote"><p>' + b.lines.map(esc).join('<br>') + '</p><div class="who">' + esc(b.who) + '</div></section>';
  }
  return '';
}

function trackersHTML() {
  var st = status(), cd = '';
  if (st.mode === 'before') cd = '<section class="card" data-testid="countdown" data-days="' + st.days + '"><div class="k"><b>The countdown</b><span>' + fmtDate(S.start) + '</span></div><div class="cd"><span class="big">' + st.days + '</span><small>' + (st.days === 1 ? 'sleep to go' : 'sleeps to go') + '</small></div></section>';
  else if (st.mode === 'nodates') cd = '<section class="card"><div class="k"><b>The countdown</b><span>No dates yet</span></div><a class="go" href="#/settings">Set the dates to start it <span aria-hidden="true">›</span></a></section>';
  else if (st.mode === 'during') cd = '<section class="card"><div class="k"><b>On the trip</b><span>Chapter ' + st.day.n + '</span></div><h2>' + esc(st.day.name) + '</h2><a class="go" href="#/day/' + st.day.id + '">Open today’s chapter <span aria-hidden="true">›</span></a></section>';
  return top('#/today', 'Today') + '<div class="dh"><div class="kick">One ledger · joint custody of the magic</div><h1 class="ink">Trackers</h1></div>' + cd
    + TRACKERS.map(function (g) {
      var n = S.trk[g.grp].filter(Boolean).length, all = n === g.items.length;
      return '<section class="grp' + (all ? ' done' : '') + '" data-grp="' + g.grp + '"><div class="grp-h"><h2>' + esc(g.title) + '</h2><span class="c" data-count>' + n + ' of ' + g.items.length + '</span></div><p class="sub">' + esc(g.sub) + '</p><div class="ticks">'
        + g.items.map(function (it, i) { var on = !!S.trk[g.grp][i]; return '<button type="button" class="tk" data-act="trk" data-grp="' + g.grp + '" data-i="' + i + '" aria-pressed="' + on + '">' + BOX + '<span><b>' + esc(it[0]) + '</b><span>' + esc(it[1]) + '</span></span></button>'; }).join('')
        + '</div></section>';
    }).join('');
}

function settingsHTML() {
  var pv = preview();
  return top('#/today', 'Today') + '<div class="dh"><div class="kick">The endpapers</div><h1 class="ink">Settings</h1></div>'
    + '<section class="set"><h2>Trip dates</h2><p>The first day of the trip (Chapter I). Everything else follows from it, in Orlando time. Saved on this phone only.</p>'
    + '<div class="datebox"><label class="sr" for="start">First day</label><input id="start" type="date" data-testid="start-date" value="' + esc(S.start || '') + '"><button type="button" class="btn" data-act="save-dates">Save</button></div>'
    + (S.start ? '<p style="margin-top:8px">' + fmtDate(S.start) + ' → ' + fmtDate(S.start, DAYS.length - 1) + ' · <button type="button" class="btn ghost" style="min-height:44px;padding:0 10px" data-act="clear-dates">Clear</button></p>' : '') + '</section>'
    + '<section class="set"><h2>Preview a trip day</h2><p>See the Today page as it will look on a given day and time. For trying it out; ends when you close the app.</p>'
    + '<div class="sel"><label class="sr" for="pv-day">Day</label><select id="pv-day">' + DAYS.map(function (d) { return '<option value="' + d.id + '"' + (pv && pv.day === d.id ? ' selected' : '') + '>Chapter ' + d.n + ' · ' + esc(d.name) + '</option>'; }).join('') + '</select>'
    + '<label class="sr" for="pv-time">Time</label><select id="pv-time">' + [480, 600, 620, 720, 840, 1080, 1260].map(function (m) { return '<option value="' + m + '"' + (pv && pv.mins === m ? ' selected' : '') + '>' + clock(m) + '</option>'; }).join('') + '</select>'
    + '<button type="button" class="btn" data-act="start-preview">Preview</button>' + (pv ? '<button type="button" class="btn ghost" data-act="end-preview">End</button>' : '') + '</div></section>'
    + '<section class="set"><div class="row"><div><h2>Sound</h2><p>A soft quill-and-chime when you tick something off.</p></div><button type="button" class="switch" role="switch" data-act="sound" aria-checked="' + !!S.sound + '" aria-label="Sound"></button></div></section>'
    + '<section class="set"><h2>About this book</h2><p>' + (META.factsVerified ? 'Park facts verified ' + META.factsVerified + ' against Universal Orlando’s official site.' : 'Park facts are not yet verified. Anything marked “Check before trip” needs a look before you go.') + '</p>'
    + '<p style="margin-top:6px">Ticks and dates live on this phone only. Version ' + VERSION + '.</p></section>';
}
function notFound() { return top('#/today', 'Today') + '<div class="dh"><h1>Page torn out</h1></div><p class="lede">That page isn’t in this book. <a href="#/today">Back to today</a>.</p>'; }

/* ---------- gallery ---------- */
var G = { mode: 'all' }, V = { list: [], i: 0, from: null };
var GMODES = [['all', 'All'], ['day', 'By day'], ['land', 'By land'], ['photo', 'Photos'], ['art', 'Art']];
function gTile(c, i) { var first = i < 6, top = i < 15; /* the first screen loads at once (two rows with priority); the rest as you scroll */ return '<button type="button" class="gt" data-act="view" data-scope="g" data-key="' + c.key + '" aria-label="' + (c.k === 'art' ? 'Art: ' : 'Photo: ') + esc(c.v.caption || c.s.title) + '"><img class="' + c.k + '" src="' + esc(c.v.grid || c.v.thumb) + '" alt="" width="240" height="240" ' + (first ? 'fetchpriority="high"' : top ? '' : 'loading="lazy"') + ' decoding="async">' + (c.k === 'art' ? '<span class="badge">Art</span>' : '') + '</button>'; }
function gGroups() {
  var all = allPics(), m = G.mode;
  if (m === 'photo' || m === 'art') return [{ t: '', items: all.filter(function (c) { return c.k === m; }) }];
  if (m === 'day') return DAYS.map(function (d) { return { t: 'Chapter ' + d.n + ' · ' + d.name, items: all.filter(function (c) { return (c.s.days || []).indexOf(d.id) >= 0; }) }; });
  if (m === 'land') return Object.keys(LANDS).map(function (l) { return { t: LANDS[l], items: all.filter(function (c) { return c.s.land === l; }) }; });
  return [{ t: '', items: all }];
}
function galleryHTML() {
  var groups = gGroups().filter(function (g) { return g.items.length; }), n = allPics().length;
  var h = top('#/today', 'Today') + '<div class="dh"><div class="kick">The plates & photographs</div><h1 class="ink">Gallery</h1></div>'
    + '<p class="lede">' + (n ? n + ' pictures. Tap one to open it; swipe to turn the page.' : 'No pictures yet.') + '</p>'
    + '<div class="chips" role="group" aria-label="Filter pictures">' + GMODES.map(function (m) { return '<button type="button" class="chip" data-act="gmode" data-m="' + m[0] + '" aria-pressed="' + (G.mode === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div>';
  var seen = 0;
  groups.forEach(function (g) { h += (g.t ? '<h2 class="gh">' + esc(g.t) + '</h2>' : '') + '<div class="grid">' + g.items.map(function (it) { return gTile(it, seen++); }).join('') + '</div>'; });
  if (n && !groups.length) h += '<p class="lede">Nothing under this filter yet.</p>';
  return h;
}
function viewerOpen(key, scoped, from) {
  var list = scoped ? [].concat.apply([], gGroups().map(function (g) { return g.items; })) : allPics();
  V.list = list; V.i = Math.max(0, list.map(function (c) { return c.key; }).indexOf(key)); V.from = from || null;
  var el = document.getElementById('viewer'); if (!el) { el = document.createElement('div'); el.id = 'viewer'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Picture viewer'); document.getElementById('app').appendChild(el); }
  var x0 = null;
  el.ontouchstart = function (e) { x0 = e.touches[0].clientX; };
  el.ontouchend = function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 45) viewerStep(dx < 0 ? 1 : -1); };
  document.documentElement.classList.add('viewing'); viewerDraw(); el.querySelector('[data-act="vclose"]').focus();
}
function viewerDraw() {
  var el = document.getElementById('viewer'), c = V.list[V.i]; if (!el || !c) return;
  el.innerHTML = '<div class="vbar"><span data-testid="vcount">' + (V.i + 1) + ' of ' + V.list.length + '</span><button type="button" class="vx" data-act="vclose" aria-label="Close picture">Close ✕</button></div>'
    + '<div class="vstage"><button type="button" class="vnav prev" data-act="vprev" aria-label="Previous picture">‹</button>'
    + '<img data-testid="vimg" src="' + esc(c.v.file) + '" data-mid="' + esc(c.v.mid) + '" alt="' + esc(c.v.caption || c.s.title) + '" width="' + c.v.w + '" height="' + c.v.h + '">'
    + '<button type="button" class="vnav next" data-act="vnext" aria-label="Next picture">›</button></div>'
    + '<div class="vcap"><p class="vt">' + (c.k === 'art' ? '<span class="badge">Art</span> ' : '') + esc(c.v.caption || c.s.title) + '</p><p class="vc" data-testid="vcredit">' + creditLine(c) + '</p></div>';
}
function viewerStep(d) { if (!V.list.length) return; V.i = (V.i + d + V.list.length) % V.list.length; viewerDraw(); }
function viewerClose() { var el = document.getElementById('viewer'); if (el) el.parentNode.removeChild(el); document.documentElement.classList.remove('viewing'); if (V.from && document.body.contains(V.from)) V.from.focus(); }
document.addEventListener('keydown', function (e) { if (!document.getElementById('viewer')) return; if (e.key === 'Escape') viewerClose(); else if (e.key === 'ArrowRight') viewerStep(1); else if (e.key === 'ArrowLeft') viewerStep(-1); });
// A picture that fails to load is swapped for the themed tile, never left as a broken icon.
document.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.getAttribute('data-mid')) { var m = t.getAttribute('data-mid'); t.removeAttribute('data-mid'); t.src = m; return; } // viewer offline: fall back to the stored mid-size copy
  if (t && t.tagName === 'IMG' && t.closest && t.closest('#view')) { var b = t.parentNode; b.classList.add('nopic'); b.innerHTML = NOPIC; } }, true);

/* ---------- router ---------- */
var TABS = [['today', 'Today'], ['chapters', 'Chapters'], ['wings', 'Wings'], ['gallery', 'Gallery'], ['trackers', 'Trackers']];
function route(quiet) {
  var parts = (location.hash || '#/today').replace(/^#\/?/, '').split('/'), r = parts[0] || 'today', html, tab = r;
  if (r === 'today') html = todayHTML();
  else if (r === 'chapters') html = chaptersHTML();
  else if (r === 'day') { html = dayHTML(+parts[1]); tab = 'chapters'; }
  else if (r === 'wings') html = wingsHTML();
  else if (r === 'wing') { html = wingHTML(parts[1]); tab = 'wings'; }
  else if (r === 'gallery') html = galleryHTML();
  else if (r === 'trackers') html = trackersHTML();
  else if (r === 'settings') { html = settingsHTML(); tab = ''; }
  else { html = notFound(); tab = ''; }
  viewerClose();
  var v = document.getElementById('view');
  v.innerHTML = '<div data-route="' + esc(parts.join('/')) + '"' + (rm() || quiet ? '' : ' class="turn"') + '>' + html + '</div>';
  document.getElementById('tabs').innerHTML = TABS.map(function (t) { return '<a href="#/' + t[0] + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('');
  var title = (v.querySelector('h1') || {}).textContent; document.title = (title && r !== 'today' ? title.trim() + ' · ' : '') + 'Nine & Three-Quarters';
  if (!quiet) window.scrollTo(0, 0);
  magic.after(r);
}

/* ---------- actions ---------- */
function setPressed(el, on) { el.setAttribute('aria-pressed', String(on)); if (!rm()) { el.classList.remove('draw'); void el.offsetWidth; el.classList.add('draw'); } }
function onClick(e) {
  var t = e.target.closest('[data-act]'); if (!t) return;
  var a = t.getAttribute('data-act');
  if (a === 'view') { viewerOpen(t.getAttribute('data-key'), t.getAttribute('data-scope') === 'g', t); return; }
  if (a === 'vclose') { viewerClose(); return; }
  if (a === 'vnext' || a === 'vprev') { viewerStep(a === 'vnext' ? 1 : -1); return; }
  if (a === 'gmode') { G.mode = t.getAttribute('data-m'); var y = window.scrollY; route(true); window.scrollTo(0, y); return; }
  if (a === 'check') {
    var id = t.getAttribute('data-id'), on = !S.checks[id];
    if (on) S.checks[id] = 1; else delete S.checks[id];
    save(); setPressed(t, on); if (on) sound.tick();
    t.closest('.st').classList.toggle('done', on);
    var d = DAYS.filter(function (x) { return x.stops.some(function (s) { return s.id === id; }); })[0], dc = doneCount(d);
    var pg = document.querySelector('[data-prog]'); if (pg) pg.textContent = dc + ' of ' + d.stops.length + ' done';
    var bar = document.querySelector('[data-bar]'); if (bar) bar.style.width = Math.round(100 * dc / d.stops.length) + '%';
  } else if (a === 'trk') {
    var g = t.getAttribute('data-grp'), i = +t.getAttribute('data-i'), v = S.trk[g][i] ? 0 : 1;
    S.trk[g][i] = v; save(); setPressed(t, !!v); if (v) sound.tick();
    var sec = t.closest('.grp'), n = S.trk[g].filter(Boolean).length, all = n === S.trk[g].length;
    sec.querySelector('[data-count]').textContent = n + ' of ' + S.trk[g].length;
    if (all && !sec.classList.contains('done')) { sec.classList.add('done', 'sealing'); sound.seal(); } else if (!all) sec.classList.remove('done', 'sealing');
  } else if (a === 'save-dates') {
    var val = document.getElementById('start').value;
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) { S.start = val; save(); route(); }
  } else if (a === 'clear-dates') { S.start = null; save(); route(); }
  else if (a === 'start-preview') {
    try { sessionStorage.setItem('n34-preview', JSON.stringify({ day: +document.getElementById('pv-day').value, mins: +document.getElementById('pv-time').value })); } catch (err) {}
    location.hash = '#/today';
  } else if (a === 'end-preview') { try { sessionStorage.removeItem('n34-preview'); } catch (err) {} route(); }
  else if (a === 'sound') { S.sound = !S.sound; save(); t.setAttribute('aria-checked', String(S.sound)); if (S.sound) sound.tick(); }
  else if (a === 'unseal') {
    var L = document.getElementById('letter-' + t.getAttribute('data-k'));
    t.setAttribute('aria-expanded', 'true'); sound.seal();
    if (rm()) { L.classList.remove('sealed'); L.classList.add('open'); }
    else { t.querySelector('.wx').classList.add('seal-crack'); setTimeout(function () { L.classList.remove('sealed'); L.classList.add('open', 'opening'); }, 380); }
  }
}

/* ---------- optional sound (off by default) ---------- */
var sound = (function () {
  var ac = null;
  function ctx() { if (!S.sound) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } return ac; }
  function tone(f, d, v) { var c = ctx(); if (!c) return; var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(v, c.currentTime + .01); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + d); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + d); }
  function scratch() { var c = ctx(); if (!c) return; var n = c.sampleRate * .12, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (var i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) * .5; var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 3200; g.gain.value = .25; s.buffer = b; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); }
  return { tick: function () { scratch(); setTimeout(function () { tone(1318, .5, .05); }, 90); }, seal: function () { tone(523, .6, .06); setTimeout(function () { tone(784, .8, .05); }, 120); } };
})();

/* ---------- magic layer: ink reveals + gilt dust on the cover (capped, paused when hidden) ---------- */
var magic = (function () {
  var io = null, raf = 0, parts = [], cv = null;
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function dust() {
    stop(); cv = document.getElementById('dust'); if (!cv || rm()) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; var g = cv.getContext('2d'); g.scale(dpr, dpr);
    parts = []; for (var i = 0; i < 18; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.6, vy: -(.08 + Math.random() * .22), vx: (Math.random() - .5) * .12, p: Math.random() * 6.28 });
    var last = 0;
    (function frame(t) {
      if (!document.body.contains(cv) || document.hidden) { raf = 0; return; }
      raf = requestAnimationFrame(frame);
      if (t - last < 33) return; last = t; // ~30 fps is plenty for dust
      g.clearRect(0, 0, W, H);
      parts.forEach(function (q) {
        q.x += q.vx; q.y += q.vy; q.p += .04; if (q.y < -4) { q.y = H + 4; q.x = Math.random() * W; }
        var a = .25 + .35 * (1 + Math.sin(q.p)) / 2; g.beginPath(); g.fillStyle = 'rgba(169,129,47,' + a.toFixed(2) + ')'; g.arc(q.x, q.y, q.r, 0, 6.283); g.fill();
      });
    })(0);
  }
  function inks() {
    if (io) io.disconnect(); if (rm() || !('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    // Headings already on screen when the page opens are shown at once (they're what you came to read);
    // the ink writes itself only into headings you scroll down to.
    document.querySelectorAll('#view .ink').forEach(function (n) { if (n.getBoundingClientRect().top < window.innerHeight) return; io.observe(n); });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && document.getElementById('dust')) dust(); });
  var first = true, dt = 0;
  return { after: function (r) {
    inks(); clearTimeout(dt); stop();
    if (r !== 'today') return;
    if (first) { first = false; dt = setTimeout(dust, 1200); } else dust(); // let the first paint finish before the dust starts
  }, running: function () { return !!raf; } };
})();

/* ---------- arrival: a brick wall that opens into a doorway ----------
   Once per session and once per day. Never opens by itself. The wall is a real 3D scene (assets/barrier3d.js, loaded
   only here); if 3D can't start on this device it falls back to flat bricks drawn in code, without an error.
   ?barrier=demo replays it without marking it seen; ?flat=1 forces the flat wall; ?take=quick|grand picks a pace. */
var TAKES = { quick: { brick: 620, ripple: 640, pushAt: 900, push: 1300 }, grand: { brick: 900, ripple: 1250, pushAt: 1750, push: 1750 } };
var TAKE = 'grand', barrier = null;
function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function canGL() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
function arrival() {
  var q = location.search, demo = /[?&]barrier=demo/.test(q), seen = false;
  try { seen = sessionStorage.getItem('n34-arrived') === '1' || localStorage.getItem('n34-arrived-day') === dayKey(); } catch (e) {}
  if ((seen && !demo) || /[?&]noarrive=1/.test(q)) return;
  var tk = TAKES[(/[?&]take=(quick|grand)/.exec(q) || [])[1] || TAKE], still = rm(), T = tk.pushAt + tk.push;
  var W = window.innerWidth, H = window.innerHeight;
  var aw = Math.min(W * 0.66, H * 0.44), cx = W / 2, top = H - Math.min(H * 0.74, aw * 2.05), r = aw / 2; // the archway, from the screen size
  var el = document.createElement('div'); el.id = 'arrival'; el.className = 'wait'; el.setAttribute('data-testid', 'arrival'); el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', 'A brick wall. Tap the wall to step through');
  el.style.setProperty('--bd', tk.brick + 'ms'); el.style.setProperty('--pa', tk.pushAt + 'ms'); el.style.setProperty('--pd', tk.push + 'ms'); el.style.setProperty('--T', T + 'ms');
  el.innerHTML = '<div class="glow" style="background:radial-gradient(ellipse ' + (aw * 0.9).toFixed(0) + 'px ' + ((H - top) * 0.75).toFixed(0) + 'px at ' + cx.toFixed(0) + 'px ' + (top + (H - top) * 0.55).toFixed(0) + 'px, rgba(255,214,140,.9), rgba(255,190,110,.35) 55%, transparent 75%)"></div>'
    + '<span class="hint" style="top:' + Math.round(top + (H - top) * 0.42) + 'px">Tap the wall</span>';
  document.body.appendChild(el);
  var mode = 'loading', state = 'wall', gl = null, flat = null, tEnd, tGive, tNudge = setTimeout(function () { el.classList.add('nudge'); }, 6000); // brighter hint, never auto-open

  /* Flat fallback: bricks as plain elements, moved with transform and opacity only. */
  function buildFlat() {
    if (mode !== 'loading') return; mode = 'flat'; clearTimeout(tGive);
    var cols = Math.max(5, Math.round(W / 112)), bw = W / cols, bh = Math.round(bw * 0.42), rows = Math.ceil(H / bh);
    function inArch(x, y) { if (y < top) return false; if (y >= top + r) return Math.abs(x - cx) <= r; var dx = x - cx, dy = y - (top + r); return dx * dx + dy * dy <= r * r; }
    var TONES = ['#853f27', '#793722', '#7d3a24', '#8c452b', '#74331f'], seed = 7, html = ''; flat = [];
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var ry = 0; ry < rows; ry++) { var off = ry % 2 ? -bw / 2 : 0, n = cols + (ry % 2 ? 1 : 0);
      for (var c = 0; c < n; c++) { var x = off + c * bw, y = ry * bh, mx = x + bw / 2, my = y + bh / 2, arch = inArch(mx, my); flat.push({ mx: mx, my: my, arch: arch });
        html += '<i class="bk' + (arch ? ' a' : '') + (mx < cx ? ' l' : ' r') + '" style="left:' + x.toFixed(1) + 'px;top:' + y + 'px;width:' + (bw + 0.6).toFixed(1) + 'px;height:' + (bh + 0.6) + 'px;background-color:' + TONES[Math.floor(rnd() * TONES.length)] + '"></i>'; } }
    var wall = document.createElement('div'); wall.className = 'wall'; wall.style.transformOrigin = cx.toFixed(0) + 'px ' + (top + (H - top) * 0.6).toFixed(0) + 'px'; wall.innerHTML = html;
    el.insertBefore(wall, el.querySelector('.hint')); el.classList.remove('wait');
  }
  /* 3D wall: fetched only now, never blocking the home screen (which is already drawn underneath). */
  if (/[?&]flat=1/.test(q) || !canGL()) buildFlat();
  else {
    var started3d = false, start3d = function () {
    if (started3d) return; started3d = true;
    tGive = setTimeout(buildFlat, 4000); // slow or failed download: don't leave a blank wall
    import('./barrier3d.js?v=' + VERSION).then(function (M) {
      if (mode !== 'loading') return;
      var g = M.create(el, { W: W, H: H, take: tk, v: VERSION, manual: demo && /[?&]manual=1/.test(q) });
      return g.ready.then(function () { if (mode !== 'loading') { g.dispose(); return; } mode = '3d'; gl = g; clearTimeout(tGive); el.classList.remove('wait'); el.classList.add('three'); });
    }).catch(function () { buildFlat(); });
    };
    // The home screen goes first: the wall's 3D files start only after the home screen's main picture has been drawn.
    var tries = 0, afterHome = function () {
      if (mode !== 'loading') return;
      var img = document.querySelector('#view [data-route] img'), go = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(function () { if (mode === 'loading') start3d(); }, 60); }); }); };
      if (!document.querySelector('#view [data-route]') && tries++ < 40) { setTimeout(afterHome, 50); return; }
      if (img && !img.complete) { img.addEventListener('load', go); img.addEventListener('error', go); setTimeout(go, 2500); } else go();
    };
    if (document.readyState === 'complete') afterHome(); else window.addEventListener('load', afterHome);
  }

  function done() { clearTimeout(tEnd); clearTimeout(tNudge); clearTimeout(tGive); if (gl) gl.dispose(); if (el.parentNode) el.parentNode.removeChild(el); barrier = null; }
  function finish() { state = 'done'; el.classList.add('skip'); tEnd = setTimeout(done, still ? 460 : 200); }
  /* The one tap handler. Attach a sound here later: it runs exactly once, on the tap that opens the wall. */
  function openBarrier(x, y) {
    if (mode === 'loading') buildFlat(); // tapped before the 3D wall was ready
    state = 'opening'; clearTimeout(tNudge);
    if (!demo) { try { sessionStorage.setItem('n34-arrived', '1'); localStorage.setItem('n34-arrived-day', dayKey()); } catch (e) {} }
    if (still) { finish(); return; } // reduced motion: no brick movement, a soft fade
    if (mode === '3d') gl.open(x, y);
    else { var far = 1, k, nodes = el.querySelectorAll('.bk');
      for (k = 0; k < flat.length; k++) if (flat[k].arch) far = Math.max(far, Math.hypot(flat[k].mx - x, flat[k].my - y));
      for (k = 0; k < flat.length; k++) if (flat[k].arch) nodes[k].style.animationDelay = Math.round(Math.hypot(flat[k].mx - x, flat[k].my - y) / far * tk.ripple) + 'ms'; }
    el.classList.add('open'); if (!(gl && /[?&]manual=1/.test(q))) tEnd = setTimeout(done, T + 80);
  }
  function tap(e) { if (state === 'wall') openBarrier(e && e.clientX != null ? e.clientX : cx, e && e.clientY != null ? e.clientY : H * 0.6); else if (state === 'opening') finish(); /* second tap skips to the end */ }
  el.addEventListener('click', tap);
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(null); } else if (e.key === 'Escape') finish(); });
  barrier = { mode: function () { return mode; }, state: function () { return state; }, total: T, info: function () { return gl ? gl.info : flat ? { bricks: flat.length, arch: flat.filter(function (b) { return b.arch; }).length } : null; },
    moved: function () { return gl ? gl.moved() : 0; }, seek: function (ms) { if (gl) gl.seek(ms); } };
}

/* ---------- boot ---------- */
window.N34 = { version: VERSION, barrier: function () { return barrier; }, images: function () { return IMG; }, magicRunning: function () { return magic.running(); }, _status: status, _parkNow: parkNow };
function boot() {
  document.getElementById('app').addEventListener('click', onClick);
  window.addEventListener('hashchange', function () { route(); });
  arrival();
  var go = function () { route(); };
  // Pictures are described in one file; the app still opens (with fallback tiles) if it can't be read.
  fetch('assets/img/credits.json?v=' + VERSION).then(function (r) { return r.json(); }).then(function (j) { if (j && j.slots) IMG = j; }).catch(function () {}).then(go);
  setInterval(function () { var r = (location.hash || '#/today').split('/')[1] || 'today'; if (r === 'today' && !document.hidden) route(true); }, 60000);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
