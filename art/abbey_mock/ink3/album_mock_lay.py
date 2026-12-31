"""Lays real cards (tests/card_shots.gd, scale 1.5) and the words on the book of album_mock.py.   python3 album_mock_lay.py album.png faces_dir out.jpg id id ...  (twelve ids)"""
import sys, json, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
src, faces, out, ids = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); K = im.shape[1] / 1600; D = json.load(open(os.path.splitext(src)[0] + '.json'))
base = np.array([0xb9, 0xab, 0x8c], np.float32); n = 0
soft = cv2.GaussianBlur(im, (0, 0), 9 * K)
for c in D['cards']:
    if c['kind'] != 'card' or n >= len(ids): continue
    f = np.asarray(Image.open(f'{faces}/{ids[n]}.png').convert('RGBA')).astype(np.float32); n += 1
    f = f[60:438, 60:339]; h, w = f.shape[:2]; q = np.float32(c['q']) * K; M = cv2.getPerspectiveTransform(np.float32([(0, 0), (w, 0), (w, h), (0, h)]), q)
    W = cv2.warpPerspective(f, M, (im.shape[1], im.shape[0]), flags=cv2.INTER_AREA); a = W[..., 3:] / 255
    light = soft / base; light = light / 1.0
    im = im * (1 - a) + np.clip(W[..., :3] * np.clip(light * .92, 0, 1.15), 0, 255) * a
P = Image.fromarray(im.clip(0, 255).astype(np.uint8)); F = lambda s, i=False: ImageFont.truetype('/home/claude/ostium/assets/fonts/' + ('IMFeENit28P.ttf' if i else 'IMFeENsc28P.ttf'), int(s * K))
def word(t, x, y, s, col, rot=0, it=False, a=235):
    f = F(s, it); b = f.getbbox(t); L = Image.new('RGBA', (b[2] + 20, b[3] + 20), (0, 0, 0, 0)); ImageDraw.Draw(L).text((10, 6), t, font=f, fill=col + (a,)); L = L.rotate(rot, expand=True, resample=Image.BICUBIC); P.paste(L, (int(x * K - L.width / 2), int(y * K - L.height / 2)), L)
RUB, INK, GR = (126, 28, 22), (52, 36, 22), (66, 60, 54)
word('The Bulwark', 520, 161, 30, RUB, 0); word('fourteen of a hundred and nine', 1075, 158, 21, INK, 0, True); word('leaf one', 480, 854, 17, INK, 0, True); word('leaf two', 1115, 854, 17, INK, 0, True)
names = ['Winter Vigil', 'Toll the Hinges', 'Hold Fast']; hints = ['fell a guardian with a Bulwark at Death\u2019s Door', 'end a fight with 30 Block', 'win a Purge']; i = j = 0
for c in D['cards']:
    x, y = np.mean(c['q'], 0); r = -np.degrees(np.arctan2(c['q'][1][1] - c['q'][0][1], c['q'][1][0] - c['q'][0][0]))
    if c['kind'] == 'pencil': word(names[i % 3], x, y + 74, 17, GR, r, True, 220); i += 1
    if c['kind'] == 'note': word('sealed', x, y + 66, 16, INK, r, True, 210); j += 1
P.save(out, quality=92); print(out, P.size)
