"""The cover's GIF (docs/PROMOTION.md: at most 3 MB, first frame = the still, moving by its second frame).
    python3 art/cover/hand2/anim.py <work> <cards> <out>
The left hand lifts its card and it burns away as the game burns a played card (shaders/card_fx.gdshader), sparks flying; the King's eyes come up from the
cards to us, pale and glowing, his brow knots; a new card is drawn up into the hand; he looks down again. The right hand breathes. The fan's glow is held
still: a moving glow repaints half the frame and breaks the limit."""
import json, math, os, shutil, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import scene as SC, cover as CV
from scene import ease
work, cards, out = sys.argv[1:4]; FPS, DUR = 15, 3.4; N = int(FPS * DUR); MAX = 3_000_000


def eye(t):
    look = ease((t - 0.1) / 0.4) * (1 - ease((t - 2.55) / 0.6)); ex = ey = 0.0
    if 0.5 <= t <= 2.55: ph = (t - 0.5) / 2.05 * 2 * math.pi; w = math.sin(ph / 2) ** 2; ex, ey = 2.6 * math.sin(ph) * w, -1.0 * math.sin(2 * ph) * w
    q = lambda v, k: round(v / k) * k + 0.0
    return q(ex * look, 0.5), q(ey * look, 0.5), round(q(look, 0.1), 2), round(q(ease((t - 0.25) / 0.45) * (1 - ease((t - 2.45) / 0.6)), 0.1), 2)
E = [eye(i / FPS) for i in range(N)]; name = lambda e: "rest" if e == (0, 0, 0, 0) else "_".join(f"{v:g}" for v in e)
P = CV.parts(work, 1, CV.STILL + [f"king_eyes@{','.join(f'{v:g}' for v in e)}=eyes_{name(e)}" for e in sorted(set(E)) if name(e) != "rest"])
s = SC.Scene(P, cards, 1)

# the burn: value noise over the card, as the shader's
cA = np.asarray(s.play).astype(np.float32) / 255; ys, xs = np.nonzero(cA[..., 3] > 0.01); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); rng = np.random.default_rng(7)
def vn(h, w, c):
    g = rng.random((h // c + 3, w // c + 3)).astype(np.float32); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32) / c; i, j = yy.astype(int), xx.astype(int); fy, fx = yy - i, xx - j; fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    return (g[i, j] * (1 - fx) + g[i, j + 1] * fx) * (1 - fy) + (g[i + 1, j] * (1 - fx) + g[i + 1, j + 1] * fx) * fy
hh, ww = y1 - y0 + 1, x1 - x0 + 1; n = vn(hh, ww, 150) * 0.72 + vn(hh, ww, 46) * 0.2 + vn(hh, ww, 14) * 0.08; n = (n - n.min()) / (n.max() - n.min()); NZ = np.full(cA.shape[:2], 2, np.float32); NZ[y0:y1 + 1, x0:x1 + 1] = n
st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); EMB = np.array([1.0, 0.6, 0.24], np.float32)
def burnt(b):
    c = cA.copy(); t = 0.15 + 0.85 * b; keep = st(t, t + 0.012, NZ); ch = (keep * (1 - st(t + 0.012, t + 0.07, NZ)))[..., None]; edge = (1 - st(0.0, 0.045, t - NZ)) * (1 - keep); e = edge[..., None]
    c[..., :3] = c[..., :3] * (1 - ch * 0.92) + np.array([0.07, 0.035, 0.02]) * ch * 0.92; c[..., :3] = c[..., :3] * (1 - e) + np.minimum(EMB * 0.75 * (1 - e) + EMB * 1.2 * e, 1) * e; c[..., 3] *= np.maximum(keep, edge * (c[..., 3] > 0.75))
    return Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), edge * (cA[..., 3] > 0.75)

fr = f"{work}/frames"; shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr); ti = CV.title(work, 1, "cover"); dk = CV.under(ti.size, 1); R = np.random.default_rng(3); sparks = []
for i in range(N):
    t = i / FPS; lift = 52 * ease(t / 0.3) * (1 - ease((t - 1.45) / 0.45)); b = max(0.0, min(1.0, (t - 0.55) / 0.75)); b = 0.5 - 0.5 * math.cos(math.pi * b); deal = ease((t - 2.0) / 0.5); card, dy, k, lo = None, 0, 1.0, 0.0
    if 0 < b < 1:
        card, ed = burnt(b); yy, xx = np.nonzero(ed > 0.5); k = (1 - b) * (1 + 0.6 * math.sin(math.pi * b)); lo = ease(b / 0.45)
        for j in R.choice(len(xx), size=min(9, len(xx)), replace=False): sparks.append([xx[j] - SC.PAD, yy[j] - SC.PAD - lift, t, int(R.integers(1, 4)), (R.random() - 0.5) * 40, 60 + R.random() * 120])
    elif b >= 1:
        card, k = False, deal
        if deal > 0:
            c = np.asarray(s.play).astype(np.float32); f = (1 - deal) * 0.5; c = np.dstack([c[..., :3] * (1 - f) + np.array([255, 232, 176]) * f, c[..., 3] * min(1, deal * 1.8)]); card = s.play if deal >= 1 else Image.fromarray(c.astype(np.uint8)); dy = -70 * (1 - deal)
    ex = [(q[0] + q[4] * u, q[1] - q[5] * u, u, q[3]) for q in sparks for u in [(t - q[2]) / 0.9] if 0 <= u < 1]
    f = s.crop(s.frame(name(E[i]), lift, card, dy, k, (5 * math.sin(2 * math.pi * t / DUR), 0.7 * math.sin(4 * math.pi * t / DUR)), t / DUR, ex, E[i][2] * 0.5, lo)).convert("RGBA"); f.alpha_composite(dk); f.alpha_composite(ti); f.convert("RGB").resize((630, 500), Image.LANCZOS).save(f"{fr}/{i:03d}.png")
print("frames", N, "eye states", len(set(E)))
gif = os.path.join(out, "ostium_cover_630x500.gif"); best = None
for col, bay in [(256, 3), (240, 4), (224, 4), (208, 4), (192, 4), (176, 4), (160, 5), (144, 5), (128, 5)]:   # as many colours as the limit allows
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{fr}/%03d.png", "-vf", f"split[x][y];[x]palettegen=max_colors={col}:stats_mode=diff[p];[y][p]paletteuse=dither=bayer:bayer_scale={bay}:diff_mode=rectangle", "-loop", "0", gif], check=True)
    print(col, "colours", os.path.getsize(gif))
    if os.path.getsize(gif) <= MAX: break
else: sys.exit("still over 3 MB: fewer embers, a shorter tail, then a lower frame rate (docs/PROMOTION.md)")
g = np.asarray(Image.open(gif).convert("RGB")).astype(int); c = np.asarray(Image.open(os.path.join(out, "ostium_cover_630x500.png")).convert("RGB")).astype(int); print("first frame against the still: mean difference", round(float(np.abs(g - c).mean()), 2), "of 255")
