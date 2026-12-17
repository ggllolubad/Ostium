"""Review sheet for relic icons: each relic at 512 over the game's dark panel colour, beside the same icon at 128, 48, 32
and 22 px (22 is UiStyle.icon_tag, the smallest it is shown) and the 22 px one blown up 3x with hard pixels, with its
name and a one-line note of what the picture shows. Optional first cell: a reference (e.g. the Ironbound card crop).
Usage: python3 rl_sheet.py PNG_DIR OUT.png [--ids a,b,c] [--notes notes.json] [--ref ref.png] [--cols 2]"""
import os, sys, json, argparse
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--ids', default=''); ap.add_argument('--notes', default=''); ap.add_argument('--ref', default='')
ap.add_argument('--cols', type=int, default=2); ap.add_argument('--big', type=int, default=384)
A = ap.parse_args()
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
ids = [i for i in A.ids.split(',') if i] or sorted(f[:-4] for f in os.listdir(A.src) if f.endswith('.png'))
notes = json.load(open(A.notes)) if A.notes and os.path.exists(A.notes) else {}
BG, PANEL = (30, 27, 24), (58, 53, 47)
B = A.big
CW, CH = B + 24 + 128 + 16 + 66 + 30, B + 74
cells = (['__ref'] if A.ref else []) + ids
rows = (len(cells) + A.cols - 1) // A.cols
sheet = Image.new('RGB', (A.cols * CW, rows * CH), BG); d = ImageDraw.Draw(sheet)


def wrap(t, n=70):
    out, line = [], ''
    for w in t.split():
        if len(line) + len(w) + 1 > n:
            out.append(line); line = w
        else:
            line = (line + ' ' + w).strip()
    return out + [line] if line else out


for i, k in enumerate(cells):
    x, y = (i % A.cols) * CW, (i // A.cols) * CH
    d.rectangle([x + 4, y + 4, x + CW - 5, y + CH - 5], fill=PANEL)
    if k == '__ref':
        r = Image.open(A.ref).convert('RGB'); r.thumbnail((CW - 24, B)); sheet.paste(r, (x + 12, y + 12))
        d.text((x + 12, y + B + 22), 'reference: the passed Ironbound card (the bar)', fill=(225, 216, 198), font=FB); continue
    im = Image.open(os.path.join(A.src, k + '.png')).convert('RGBA')
    big = im.resize((B, B), Image.LANCZOS); sheet.paste(big, (x + 12, y + 12), big)
    xx = x + 12 + B + 12
    yy = y + 12
    for s in (128, 48, 32, 22):
        t = im.resize((s, s), Image.LANCZOS); sheet.paste(t, (xx, yy), t); yy += s + 10
    t = im.resize((22, 22), Image.LANCZOS).resize((66, 66), Image.NEAREST); sheet.paste(t, (xx, yy), t)
    d.text((x + 12, y + B + 16), k.replace('rl_', '').replace('_', ' ').title(), fill=(236, 226, 204), font=FB)
    for j, ln in enumerate(wrap(notes.get(k, ''))[:2]):
        d.text((x + 12, y + B + 38 + j * 17), ln, fill=(200, 190, 170), font=F)
sheet.save(A.out)
print('sheet', sheet.size, len(ids))
