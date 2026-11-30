#!/usr/bin/env python3
"""Cut single bricks out of the Poly Haven 'Factory Brick' wall texture (CC0) and pack them into a 512x512 atlas:
8 brick faces (4 rows x 2) + a mortar strip. The same rectangles are cut from the colour, normal and roughness maps.
Run from the repo root: python3 tools/brick_atlas.py"""
from PIL import Image, ImageFilter
import json, os
S = 'assets/barrier/src/'; O = 'assets/barrier/'
img = Image.open(S + 'diff.jpg').convert('RGB'); W, H = img.size; px = img.load()
def sat(x, y): r, g, b = px[x, y]; return (r - min(r, g, b)) + (r - b)        # brick is red-brown; mortar is grey
rows = [sum(sat(x, y) for x in range(0, W, 4)) / (W / 4) for y in range(H)]
thr = (max(rows) + min(rows)) / 2
bands = []; y = 0
while y < H:
    if rows[y] > thr:
        y0 = y
        while y < H and rows[y] > thr: y += 1
        if y - y0 > 36: bands.append((y0, y))
    else: y += 1
bricks = []
for (y0, y1) in bands:
    col = [sum(sat(x, y) for y in range(y0 + 6, y1 - 6, 3)) / ((y1 - y0 - 12) / 3) for x in range(W)]
    ct = (max(col) + min(col)) / 2; x = 0
    while x < W:
        if col[x] > ct:
            x0 = x
            while x < W and col[x] > ct: x += 1
            if 165 <= x - x0 <= 300 and x0 > 2 and x < W - 2: bricks.append((x0 + 5, y0 + 8, x - 5, y1 - 8))
        else: x += 1
bricks.sort(key=lambda b: abs((b[2] - b[0]) - 235)); pick = sorted(bricks[:8], key=lambda b: (b[1], b[0]))
assert len(pick) == 8, len(bricks)
TW, TH = 256, 96; tiles = []
def pack(name, mode, q):
    src = Image.open(S + name).convert(mode); at = Image.new(mode, (512, 512))
    for i, b in enumerate(pick):
        at.paste(src.crop(b).resize((TW, TH), Image.LANCZOS), ((i % 2) * TW, (i // 2) * TH))
    # mortar strip (rows 384..511): generated, not cut out; the joints in the photo are only a few pixels wide.
    # Colour = the photo's average mortar grey with fine grain; normal = flat; roughness = very rough.
    import random; rnd = random.Random(934)
    if name == 'diff.jpg':
        my = (bands[0][1] + bands[1][0]) // 2; sm = src.crop((40, my - 2, 600, my + 2)).resize((1, 1), Image.BOX).getpixel((0, 0))
        m = Image.new('RGB', (512, 128)); m.putdata([tuple(max(0, min(255, int(c * 0.82 + g))) for c in sm) for g in (rnd.gauss(0, 13) for _ in range(512 * 128))])
        m = m.filter(ImageFilter.GaussianBlur(0.7))
    elif name == 'nor.jpg': m = Image.new('RGB', (512, 128), (128, 128, 255))
    else: m = Image.new('L', (512, 128), 235)
    at.paste(m, (0, 384))
    at.save(O + name.replace('.jpg', '.webp').replace('diff', 'brick-color').replace('nor', 'brick-normal').replace('rough', 'brick-rough'), 'WEBP', quality=q, method=6)
pack('diff.jpg', 'RGB', 82); pack('nor.jpg', 'RGB', 84); pack('rough.jpg', 'L', 70)
json.dump({'tile': [TW, TH], 'atlas': 512, 'bricks': 8, 'mortarY': 384, 'cut': pick}, open(O + 'atlas.json', 'w'))
print('bands', len(bands), 'candidates', len(bricks), 'picked', pick)
for f in ('brick-color.webp', 'brick-normal.webp', 'brick-rough.webp'): print(f, os.path.getsize(O + f) // 1024, 'KB')
