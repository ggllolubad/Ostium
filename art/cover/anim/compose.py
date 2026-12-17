"""Step 3 of the animated cover: every frame, into <work dir>/frames.
    python3 art/cover/anim/compose.py <work dir>
"""
# compose the animated cover: King's eyes lift to the viewer and glow; the left hand lifts its card, the card burns away
# as the game burns an exhausted card (shaders/card_fx.gdshader); a new card is dealt in; embers drift on a seamless loop.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
A = sys.argv[1]; OUT = f'{A}/frames'; os.makedirs(OUT, exist_ok=True)
FPS, DUR = 15, 3.4; N = int(FPS * DUR); W, H = 1260, 1000
L = lambda n: Image.open(f'{A}/L/{n}.png').convert('RGBA')
bg, haze, fanlight, playlight = L('background'), L('haze'), L('T_card_light'), L('T_play_light')
lhb, lhc, lht, rh, grade, title = L('T_lh_back'), L('T_lh_card'), L('T_lh_thumb'), L('T_right_hand'), L('grade'), L('title')
HT = lhc.size[1]   # the hand layers are drawn taller than the cover, so a lifted wrist is not cut off
eyes = json.load(open(f'{A}/eyes.json'))
def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# --- the burn: value noise in card space, as the shader's noise at local/420 (a card is ~186 wide there)
cA = np.asarray(lhc).astype(np.float32) / 255.0
ys, xs = np.nonzero(cA[..., 3] > 0.01); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
rng = np.random.default_rng(7)
def vnoise(h, w, cell):
    gh, gw = h // cell + 3, w // cell + 3
    g = rng.random((gh, gw)).astype(np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32) / cell
    i, j = yy.astype(int), xx.astype(int); fy, fx = yy - i, xx - j
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    a, b, c, d = g[i, j], g[i, j + 1], g[i + 1, j], g[i + 1, j + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
hh, ww = y1 - y0 + 1, x1 - x0 + 1
n = vnoise(hh, ww, 150) * 0.72 + vnoise(hh, ww, 46) * 0.2 + vnoise(hh, ww, 14) * 0.08
n = (n - n.min()) / (n.max() - n.min())
NZ = np.zeros((HT, W), np.float32) + 2.0; NZ[y0:y1 + 1, x0:x1 + 1] = n
EMB = np.array([1.0, 0.6, 0.24], np.float32)
def burnt(b):
    if b <= 0: return lhc, None
    c = cA.copy(); t = 0.15 + 0.8 * b
    keep = sstep(t, t + 0.012, NZ)
    charred = keep * (1 - sstep(t + 0.012, t + 0.07, NZ))
    edge = (1 - sstep(0.0, 0.045, t - NZ)) * (1 - keep)
    c[..., :3] = c[..., :3] * (1 - charred[..., None] * 0.92) + np.array([0.07, 0.035, 0.02]) * (charred[..., None] * 0.92)
    em = EMB * 0.75 * (1 - edge[..., None]) + EMB * 1.2 * edge[..., None]
    c[..., :3] = c[..., :3] * (1 - edge[..., None]) + np.minimum(em, 1) * edge[..., None]
    c[..., 3] *= np.maximum(keep, edge * (c[..., 3] > 0.001))
    return Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), edge * (cA[..., 3] > 0.01)

# --- embers: each lives the whole loop at its own phase, so the loop is seamless
R = np.random.default_rng(3)
def mk(cx, cy, k, spread):
    out = []
    for _ in range(k):
        a = (R.random() - 0.5) * 2.0
        out.append(dict(x=cx + math.sin(a) * (120 + R.random() * spread) + (R.random() - 0.5) * 80, y=cy + 40 - R.random() * 60,
                        rise=260 + R.random() * 360, drift=(R.random() - 0.5) * 70, ph=R.random(), r=1.2 + R.random() * 3.0,
                        L=6 + R.random() * 14, col=(255, 196, 106) if R.random() < 0.5 else (255, 140, 40), halo=R.random() < 0.3,
                        loops=1 if R.random() < 0.6 else 2))
    return out
EMBERS = mk(888, 806, 26, 240) + mk(360, 726, 22, 220)
def draw_embers(t, extra):
    lay = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(lay)
    halo = Image.new('RGBA', (W, H)); dh = ImageDraw.Draw(halo)
    for e in EMBERS:
        u = (t / DUR * e['loops'] + e['ph']) % 1.0
        x = e['x'] + e['drift'] * u + 6 * math.sin(u * 9 + e['ph'] * 6); y = e['y'] - e['rise'] * u
        al = int(255 * min(1, u / 0.15) * min(1, (1 - u) / 0.3) * 0.85)
        d.line([(x, y), (x + 1.5, y - e['L'])], fill=e['col'] + (al,), width=max(1, round(e['r'])))
        if e['halo']: dh.ellipse([x - e['r'] * 3, y - e['r'] * 3, x + e['r'] * 3, y + e['r'] * 3], fill=(255, 140, 40, al // 4))
    for (x, y, u, s) in extra:   # sparks thrown off the burning card
        al = int(255 * (1 - u)); L_ = 8 + 10 * (1 - u)
        d.line([(x, y), (x + 1, y - L_)], fill=(255, 200, 110, al), width=s)
        dh.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(255, 140, 40, al // 3))
    halo = halo.filter(ImageFilter.GaussianBlur(4)); halo.alpha_composite(lay); return halo

def glow_eyes(g):
    lay = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(lay)
    for (x, y) in [(535, 446), (742, 442)]:
        d.ellipse([x - 62, y - 24, x + 62, y + 24], fill=(150, 215, 255, int(120 * g)))
        d.ellipse([x - 26, y - 10, x + 26, y + 10], fill=(215, 245, 255, int(150 * g)))
    return lay.filter(ImageFilter.GaussianBlur(14))
def screen(base, over):
    b = np.asarray(base).astype(np.float32) / 255; o = np.asarray(over).astype(np.float32) / 255
    oa = o[..., 3:4]; rgb = 1 - (1 - b[..., :3]) * (1 - o[..., :3] * oa)
    return Image.fromarray((np.dstack([rgb, b[..., 3:4]]) * 255).astype(np.uint8))
def mul_alpha(im, k):
    if k >= 0.999: return im
    a = np.asarray(im).copy(); a[..., 3] = (a[..., 3] * max(0, k)).astype(np.uint8); return Image.fromarray(a)
def moved(im, dy, deg, c=(888, 866)):   # turn deg about c, then raise by dy (inverse map for PIL)
    a = math.radians(deg); ca, sa = math.cos(a), math.sin(a)
    # out p -> in q = R(-a)(p + (0, dy) - c) + c
    return im.transform((W, H), Image.AFFINE, (ca, sa, c[0] - ca * c[0] - sa * (c[1] - dy), -sa, ca, c[1] + sa * c[0] - ca * (c[1] - dy)), resample=Image.BICUBIC)
def shifted(im, dy):
    o = Image.new('RGBA', (W, H)); o.alpha_composite(im, (0, -int(round(dy))) if dy >= 0 else (0, 0)) if False else None
    return im.transform((W, H), Image.AFFINE, (1, 0, 0, 0, 1, dy), resample=Image.BICUBIC)

sparks = []
for i in range(N):
    t = i / FPS
    lift = 52 * ease((t - 0.05) / 0.3) * (1 - ease((t - 1.45) / 0.45))
    b = max(0.0, min(1.0, (t - 0.55) / 0.75)); b = 0.5 - 0.5 * math.cos(math.pi * b) if 0 < b < 1 else b   # game: sine ease in
    deal = ease((t - 2.0) / 0.5) if t >= 2.0 else (0.0 if b >= 1 else 1.0)
    f = Image.new('RGBA', (W, H), (5, 7, 12, 255))
    f.alpha_composite(bg)
    key, g = eyes[i]
    f.alpha_composite(Image.open(f'{A}/K/{key}.png').convert('RGBA'))
    f.alpha_composite(haze)
    flick = 1.0 + 0.05 * math.sin(t * 2 * math.pi * 2) + 0.03 * math.sin(t * 2 * math.pi * 3 + 1)
    rdy, rdeg = 5 * math.sin(2 * math.pi * t / DUR), 0.7 * math.sin(4 * math.pi * t / DUR)   # the right hand breathes: a slow rise and a slight turn
    f.alpha_composite(fanlight)   # held still: a moving or flickering glow repaints half the frame and the GIF must stay under 3 MB
    card_k = (1 - b) if b < 1 else deal
    f.alpha_composite(mul_alpha(shifted(playlight, lift), card_k * (1 + 0.6 * math.sin(math.pi * b) if 0 < b < 1 else 1)))
    f.alpha_composite(shifted(lhb, lift))
    if b < 1:
        cimg, edge = burnt(b)
        if edge is not None and i % 1 == 0:
            yy, xx = np.nonzero(edge > 0.5)
            if len(xx):
                for k in R.choice(len(xx), size=min(10, len(xx)), replace=False):
                    sparks.append([xx[k], yy[k] - lift, t, int(R.integers(1, 4)), (R.random() - 0.5) * 40, 60 + R.random() * 120])
        f.alpha_composite(shifted(cimg, lift))
    else:
        if deal > 0:
            c2 = mul_alpha(lhc, min(1.0, deal * 1.8))
            dy = lift - 70 * (1 - deal)   # drawn up into the hand from below
            f.alpha_composite(shifted(c2, dy))
            if deal < 1:   # dealt in hot: a white-gold flash on the new card
                fl = np.asarray(c2).copy(); fl[..., :3] = [255, 232, 176]; fl[..., 3] = (fl[..., 3] * (1 - deal) * 0.5).astype(np.uint8)
                f.alpha_composite(shifted(Image.fromarray(fl), dy))
    f.alpha_composite(shifted(lht, lift))
    f.alpha_composite(moved(rh, rdy, rdeg))
    live = []
    ex = []
    for s in sparks:
        u = (t - s[2]) / 0.9
        if 0 <= u < 1:
            ex.append((s[0] + s[4] * u, s[1] - s[5] * u, u, s[3])); live.append(s)
    sparks = [s for s in sparks if (t - s[2]) < 0.9]
    f.alpha_composite(draw_embers(t, ex))
    if g > 0: f = screen(f, glow_eyes(g))
    f.alpha_composite(grade); f.alpha_composite(title)
    f.convert('RGB').save(f'{OUT}/{i:03d}.png')
print('frames', N)
