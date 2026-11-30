/* Nine & Three-Quarters — the brick doorway as a real 3D scene (three.js).
   Loaded only for the arrival screen. Every brick is a solid block cut from photographed brick (Poly Haven
   "Factory Brick", CC0) with relief and roughness maps; mortar sits recessed behind the faces. A dim cool light
   falls on the wall from above; a warm light waits behind it. Seeded, so it plays the same every time.
   create(host, opts) → { ready, open(x, y), seek(ms), dispose(), info } */
import * as THREE from './vendor/three-0.160.0.module.min.js';

var ATLAS = { tw: 0.5, th: 96 / 512, bricks: 8, mortarV0: 0.02, mortarV1: 0.23 }; // v measured from the bottom of the texture

function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function inQuad(t) { return t * t; }
function inCubic(t) { return t * t * t; }
function inOutCubic(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function outBack(t) { var c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } // overshoots, then settles

/* A box whose every face shows one region of the atlas, with a per-brick tint baked into vertex colours. */
function box(w, h, d, u0, v0, u1, v1, tint, flipU, flipV) {
  var g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = uv.count, col = new Float32Array(n * 3);
  for (var i = 0; i < n; i++) {
    var u = uv.getX(i), v = uv.getY(i); if (flipU) u = 1 - u; if (flipV) v = 1 - v;
    uv.setXY(i, u0 + (u1 - u0) * u, v0 + (v1 - v0) * v);
    col[i * 3] = tint[0]; col[i * 3 + 1] = tint[1]; col[i * 3 + 2] = tint[2];
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
/* Join geometries (already positioned) into one, so the still part of the wall is a single draw. */
function merge(list) {
  var pos = [], nor = [], uv = [], col = [], idx = [], base = 0;
  list.forEach(function (g) {
    var p = g.attributes.position, i;
    for (i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
      uv.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i)); col.push(g.attributes.color.getX(i), g.attributes.color.getY(i), g.attributes.color.getZ(i));
    }
    for (i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base);
    base += p.count; g.dispose();
  });
  var m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); m.setIndex(idx);
  return m;
}

export function create(host, o) {
  var W = o.W, H = o.H, tk = o.take, T = tk.pushAt + tk.push, R = rng(934);
  var canvas = document.createElement('canvas'); canvas.className = 'gl'; canvas.setAttribute('aria-hidden', 'true');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); // throws if WebGL can't start
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setClearColor(0x000000, 0);

  /* World units are CSS pixels; y points up. The wall face is the plane z = 0. */
  var fov = 30, dist = H / (2 * Math.tan(fov * Math.PI / 360));
  var camera = new THREE.PerspectiveCamera(fov, W / H, 4, dist * 4);
  var eye = new THREE.Vector3(W / 2, H * 0.455, dist * 0.985), look = new THREE.Vector3(W / 2, H * 0.5, 0); // a little below centre, looking slightly up
  camera.position.copy(eye); camera.lookAt(look);
  var scene = new THREE.Scene();

  /* Brick grid from the screen size: 5 across on a phone, more on a wide screen; one spare course all round. */
  var cols = Math.max(5, Math.round(W / 112)), bw = W / cols, bh = bw * 0.43, rows = Math.ceil(H / bh), depth = bh * 1.5, joint = Math.max(2.5, bw * 0.035);
  var aw = Math.min(W * 0.66, H * 0.44), cx = W / 2, topS = H - Math.min(H * 0.74, aw * 2.05), r = aw / 2; // arch, in screen coordinates
  function inArch(sx, sy) { if (sy < topS) return false; if (sy >= topS + r) return Math.abs(sx - cx) <= r; var dx = sx - cx, dy = sy - (topS + r); return dx * dx + dy * dy <= r * r; }

  var loader = new THREE.TextureLoader(), v = o.v ? '?v=' + o.v : '';
  function tex(name, srgb) { return new Promise(function (res, rej) { loader.load('assets/barrier/' + name + v, function (t) { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, rej); }); }

  var still = [], movers = [], brickCount = 0, mat, warm, key, dust, dustGeo, dustData = [], disposed = false, rafId = 0, t0 = 0, opened = false;
  function cell(sx, sy, w) { // one brick with its bed of mortar, centred on the origin
    var i = Math.floor(R() * ATLAS.bricks), u0 = (i % 2) * ATLAS.tw, vTop = 1 - Math.floor(i / 2) * ATLAS.th, v0 = vTop - ATLAS.th;
    var shade = 0.96 + R() * 0.24, warmth = 0.06 + (R() - .5) * 0.12, tint = [shade + warmth, shade, shade - warmth * 0.9];
    var bwid = w - joint * (0.85 + R() * 0.4), bhei = bh - joint * (0.85 + R() * 0.4), proud = (R() - .3) * bh * 0.075;
    var b = box(bwid, bhei, depth, u0 + 0.012, v0 + 0.012, u0 + ATLAS.tw - 0.012, vTop - 0.012, tint, R() > .5, R() > .5);
    b.translate((R() - .5) * joint * 0.3, (R() - .5) * joint * 0.3, -depth / 2 + proud);
    var mu = R() * 0.5, m = box(w, bh, bh * 0.35, mu, ATLAS.mortarV0, mu + 0.45, ATLAS.mortarV1, [1.5, 1.45, 1.36], false, false);
    m.translate(0, 0, -bh * 0.175 - bh * 0.07); // a thin bed // recessed behind the brick faces
    return merge([b, m]);
  }

  var ready = Promise.all([tex('brick-color.webp', true), tex('brick-normal.webp'), tex('brick-rough.webp')]).then(function (t) {
    if (disposed) return;
    mat = new THREE.MeshStandardMaterial({ map: t[0], normalMap: t[1], roughnessMap: t[2], roughness: 1, metalness: 0, vertexColors: true, normalScale: new THREE.Vector2(1.6, 1.6) });
    for (var ry = -1; ry <= rows; ry++) {
      var odd = ((ry % 2) + 2) % 2, off = odd ? -bw / 2 : 0, n = cols + (odd ? 1 : 0);
      for (var c = 0; c < n; c++) { // the camera is centred left-to-right, so no spare columns are needed
        var sx = off + c * bw + bw / 2, sy = ry * bh + bh / 2, g = cell(sx, sy, bw), wx = sx, wy = H - sy; brickCount++;
        if (!inArch(sx, sy)) { g.translate(wx, wy, 0); still.push(g); continue; }
        var dx = sx - cx, side = dx < 0 ? -1 : 1, topHinge = sy < topS + r * 0.8 && Math.abs(dx) < r * 0.42;
        var pivot = new THREE.Group(), mesh = new THREE.Mesh(g, mat); mesh.castShadow = true; mesh.receiveShadow = true;
        if (topHinge) { pivot.position.set(wx, wy + bh / 2, 0); mesh.position.set(0, -bh / 2, 0); } // hinged on its top edge
        else { pivot.position.set(wx + side * bw / 2, wy, 0); mesh.position.set(-side * bw / 2, 0, 0); } // hinged on its outer edge
        pivot.add(mesh); scene.add(pivot);
        movers.push({ pivot: pivot, home: pivot.position.clone(), sx: sx, sy: sy, side: side, top: topHinge,
          turn: (topHinge ? 1 : -side) * (1.62 + R() * 0.5) * (R() < 0.12 ? 1.25 : 1), // each its own amount (about 93 to 150 degrees)
          dur: tk.brick * (0.8 + R() * 0.5), jitter: R() * 0.16, wob: [R() * 6.28, R() * 6.28, 14 + R() * 10],
          slide: topHinge ? (sy - topS) + bh * (3 + R()) : (r - Math.abs(dx)) + bw * (1.25 + R() * 0.3), delay: 0, dusted: false });
      }
    }
    var wall = new THREE.Mesh(merge(still), mat); wall.castShadow = true; wall.receiveShadow = true; scene.add(wall); still = [];

    scene.add(new THREE.HemisphereLight(0xb4c2de, 0x3a2a20, 0.85));
    key = new THREE.DirectionalLight(0xd0dcf5, 3.6); // cool, dim, from above: a station at night
    key.position.set(W * 0.26, H * 1.5, dist * 0.5); // from above and in front: relief shows, proud bricks shade the course below key.target.position.set(W / 2, H * 0.45, 0); key.castShadow = true;
    var sc = key.shadow.camera, span = Math.max(W, H) * 0.75; sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.near = 10; sc.far = dist * 4;
    key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.002; key.shadow.normalBias = 2; scene.add(key, key.target);
    warm = new THREE.PointLight(0xffb057, 0, 0, 0); // warm, behind the wall, where the home screen is
    warm.position.set(cx, H - (topS + (H - topS) * 0.5), -depth * 2.2); scene.add(warm);
    var warm2 = new THREE.PointLight(0xffc880, 0, 0, 0); warm2.position.set(cx, H - (topS + (H - topS) * 0.75), depth * 0.6); warm.userData.spill = warm2; scene.add(warm2);

    dustGeo = new THREE.BufferGeometry(); var dp = new Float32Array(40 * 3); for (var k = 0; k < 40; k++) { dp[k * 3 + 1] = -9999; dustData.push({ life: 0, vx: 0, vy: 0, vz: 0 }); }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffd9a0, size: Math.max(2.2, bw * 0.03), sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
    dust.frustumCulled = false; scene.add(dust);

    host.insertBefore(canvas, host.querySelector('.hint')); frame(0);
    api.info = { bricks: brickCount, arch: movers.length, cols: cols };
  });

  var dustNext = 0;
  function puff(m) { // a little mortar dust from a brick as it breaks free
    for (var k = 0; k < 2; k++) { var d = dustData[dustNext], p = dustGeo.attributes.position; d.life = 1; d.vx = (R() - .5) * 0.5; d.vy = -(0.5 + R() * 0.9); d.vz = 0.3 + R() * 0.5;
      p.setXYZ(dustNext, m.home.x + (R() - .5) * bw * 0.7, m.home.y + (R() - .5) * bh, 4 + R() * 10); dustNext = (dustNext + 1) % 40; }
  }
  /* Draw the scene as it stands `ms` after the tap. Pure function of time, so frames can be sampled exactly. */
  function frame(ms) {
    var k, m, opening = 0;
    for (k = 0; k < movers.length; k++) {
      m = movers[k]; var u = clamp((ms - m.delay) / m.dur), p = m.pivot;
      p.position.copy(m.home); p.rotation.set(0, 0, 0);
      if (u <= 0) continue;
      // wind-up: shudder and sink back a little
      var wind = clamp(u / 0.24), shake = Math.sin(wind * Math.PI) * (1 - clamp((u - 0.24) / 0.1));
      p.position.z = -depth * 0.07 * Math.sin(clamp(u / 0.3) * Math.PI / 2);
      p.rotation.z = Math.sin(m.wob[0] + u * m.wob[2] * 6.28) * 0.022 * shake; p.position.x += Math.sin(m.wob[1] + u * m.wob[2] * 5) * bw * 0.006 * shake;
      // the turn: slow start, snap through, overshoot, settle
      var a = m.turn * outBack(inQuad(clamp((u - 0.2) / 0.5)));
      if (m.top) p.rotation.x = a; else p.rotation.y = a;
      // then it draws back behind the wall and slides out of the opening
      var s = inOutCubic(clamp((u - 0.5) / 0.5));
      p.position.z -= depth * 1.6 * s;
      if (m.top) p.position.y += m.slide * s; else p.position.x += m.side * m.slide * s;
      opening += clamp((u - 0.25) / 0.5);
      if (!m.dusted && u > 0.22 && ms < T) { m.dusted = true; if (dustGeo) puff(m); }
    }
    var open = movers.length ? opening / movers.length : 0;
    if (warm) { warm.intensity = 0.3 + open * 6.5; warm.userData.spill.intensity = open * 0.55; key.intensity = 3.6 - open * 1.3; }
    // push-through: the camera walks through the arch; near bricks pass faster than far ones because it is a real camera
    var q = inCubic(clamp((ms - tk.pushAt) / tk.push));
    camera.position.set(eye.x + (cx - eye.x) * q, eye.y + ((H - (topS + (H - topS) * 0.58)) - eye.y) * q, eye.z + (-depth * 4.5 - eye.z) * q);
    camera.lookAt(look.x, look.y + ((H - (topS + (H - topS) * 0.58)) - look.y) * q, -dist * q);
    canvas.style.opacity = String(1 - clamp((ms - (T - 220)) / 220));
    renderer.render(scene, camera);
  }
  var last = 0;
  function tick(now) {
    if (disposed) return; var ms = now - t0, dt = Math.min(48, now - last) / 16.7; last = now;
    if (dustGeo) { var p = dustGeo.attributes.position; for (var k = 0; k < 40; k++) { var d = dustData[k]; if (d.life <= 0) continue; d.life -= 0.012 * dt; d.vy -= 0.035 * dt;
      p.setXYZ(k, p.getX(k) + d.vx * dt, d.life <= 0 ? -9999 : p.getY(k) + d.vy * dt, p.getZ(k) + d.vz * dt); } p.needsUpdate = true; }
    frame(ms);
    if (ms < T) rafId = requestAnimationFrame(tick);
  }
  var api = {
    ready: ready, info: null,
    /* Start the sequence from a tap at screen point (x, y): the bricks nearest it go first and the wave spreads out. */
    open: function (x, y) {
      if (opened) return; opened = true; var far = 1, k, d;
      for (k = 0; k < movers.length; k++) far = Math.max(far, Math.hypot(movers[k].sx - x, movers[k].sy - y));
      for (k = 0; k < movers.length; k++) { d = Math.hypot(movers[k].sx - x, movers[k].sy - y) / far; movers[k].delay = (d * 0.84 + movers[k].jitter) * tk.ripple; } // overlapping wave, not row by row
      if (!o.manual) { t0 = performance.now(); last = t0; rafId = requestAnimationFrame(tick); }
    },
    seek: function (ms) { frame(ms); },
    moved: function () { return movers.filter(function (m) { return m.pivot.rotation.x !== 0 || m.pivot.rotation.y !== 0 || m.pivot.rotation.z !== 0; }).length; },
    dispose: function () {
      if (disposed) return; disposed = true; cancelAnimationFrame(rafId);
      try { scene.traverse(function (n) { if (n.geometry) n.geometry.dispose(); }); if (mat) { mat.map.dispose(); mat.normalMap.dispose(); mat.roughnessMap.dispose(); mat.dispose(); } renderer.dispose(); renderer.forceContextLoss(); } catch (e) {}
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    }
  };
  return api;
}
