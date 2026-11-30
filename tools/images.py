#!/usr/bin/env python3
"""Build web copies of every image and sync assets/img/credits.json.
Originals: assets/img/src/stock/<slot>.<ext> (+ found.json with licenses) and assets/img/src/gemini/<slot>.<ext> (or src/chatgpt/ for slots made there).
Output:    assets/img/web/<slot>-<photo|art>.webp (viewer, <= 1000 px), ...-m.webp (640 px, used inside pages) and ...-t.webp (400 px square thumb).
Run from the repo root: python3 tools/images.py"""
import json, os, glob
from PIL import Image, ImageOps
MID, THUMB, MAXKB = 640, 400, 250
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
C = json.load(open('assets/img/credits.json'))
found = json.load(open('assets/img/src/stock/found.json')) if os.path.exists('assets/img/src/stock/found.json') else {}
prompts = json.load(open('assets/img/src/gemini/prompts.json')) if os.path.exists('assets/img/src/gemini/prompts.json') else {}
def src(kind, slot):
    for ext in ('jpg', 'jpeg', 'png', 'webp'):
        p = 'assets/img/src/%s/%s.%s' % (kind, slot, ext)
        if os.path.exists(p): return p
def build(path, slot, kind):
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    if kind == 'art' and im.size[0] > 2000:  # full-size Gemini downloads carry a scanned-paper border: trim it so the app's frame is the only frame
        # (screen captures in src/gemini/*.png were already taken inside the border)
        w, h = im.size; im = im.crop((int(w * .075), int(h * .085), int(w * .925), int(h * .915)))
    out = 'assets/img/web/%s-%s.webp' % (slot, kind)
    px = 1000
    while True:  # full size (viewer): aim for <= 100 KB so ~100 pictures in three sizes stay under 15 MB
        full = im.copy(); full.thumbnail((px, px), Image.LANCZOS); q = 68
        while True:
            full.save(out, 'WEBP', quality=q, method=6)
            if os.path.getsize(out) <= 100 * 1024 or q <= 50: break
            q -= 6
        if os.path.getsize(out) <= 100 * 1024 or px <= 800: break
        px -= 100
    assert os.path.getsize(out) <= MAXKB * 1024, out
    mid = im.copy(); mid.thumbnail((MID, MID), Image.LANCZOS); mout = out.replace('.webp', '-m.webp'); mid.save(mout, 'WEBP', quality=60, method=6)
    t = ImageOps.fit(im, (THUMB, THUMB), Image.LANCZOS, centering=(.5, .45)); tout = out.replace('.webp', '-t.webp'); t.save(tout, 'WEBP', quality=42, method=6)  # shown ~110 pt wide; q42 keeps the first Gallery screen light
    g = ImageOps.fit(im, (240, 240), Image.LANCZOS, centering=(.5, .45)); gout = out.replace('.webp', '-g.webp'); g.save(gout, 'WEBP', quality=50, method=6)  # Gallery grid tile
    return {'file': out, 'mid': mout, 'thumb': tout, 'grid': gout, 'w': full.size[0], 'h': full.size[1], 'mw': mid.size[0], 'mh': mid.size[1]}
total = 0; counts = {'photo': 0, 'art': 0}
for slot, e in C['slots'].items():
    for kind, folder in (('photo', 'stock'), ('art', 'gemini')):
        p = src(folder, slot); maker = 'Gemini'
        if kind == 'art' and not p: p = src('chatgpt', slot); maker = 'ChatGPT'  # slots Gemini's daily limit left unfilled
        if not p: e.pop(kind, None); continue
        meta = build(p, slot, kind)
        if kind == 'photo':
            f = found.get(slot, {}); assert f.get('license') and f.get('source'), 'no license logged for ' + slot
            meta.update({k: f[k] for k in ('source', 'author', 'license', 'licenseUrl', 'pulled') if k in f}); meta['caption'] = f.get('caption', e['title'])
        else:
            n = prompts.get(slot, {}).get('n'); meta['credit'] = 'AI art, %s, prompt #%s' % (maker, n) if n else 'AI art, Gemini, original plate'
            meta['pulled'] = prompts.get(slot, {}).get('date', '2026-11-29'); meta['caption'] = e['title']
        e[kind] = meta; counts[kind] += 1
        total += sum(os.path.getsize(meta[f]) for f in ('file', 'mid', 'thumb', 'grid'))
keep = set(v[k][f] for v in C['slots'].values() for k in ('photo', 'art') if k in v for f in ('file', 'mid', 'thumb', 'grid'))
for f in glob.glob('assets/img/web/*.webp'):
    if f not in keep: os.remove(f)
json.dump(C, open('assets/img/credits.json', 'w'), indent=1, ensure_ascii=False)
print('photos %d · art %d · slots %d · web image weight %.2f MB' % (counts['photo'], counts['art'], len(C['slots']), total / 1048576))
