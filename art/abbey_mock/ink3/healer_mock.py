"""Mockups, 2026-12-30: who tends the company by the wayside (Cole: "i like the wayside healer idea this can be drawn in"). First view, as the merchant has one. Not in the game.
    python3 healer_mock.py linen|sister|empty out.png [px]
The place is a hollow in a road wall, the same in all three, so that only the idea differs. In the game the world's own room would lie behind, as it does with the merchant."""
import os, sys
sys.path.insert(0, '/home/claude/ostium/tools/art/items3d')
import numpy as np
from geo import *
import table_cam as tc, table_shop as ts, table_kit as tk, props as pr, kit, supplies as su
from PIL import Image

KIND = sys.argv[1]; R = rng(11)
cam = tc.Cam(cx=0, cz=.15, E=1.46, HZ=470, FL=1560, th=0., ph=.215); S = tc.TableScene(cam)
S.amb = (.046, .052, .064); S.expo = 1.42; S.vig = .55
LIN, LIND = '#c9bda2', '#8d8068'

# ---- the hollow: a wall of coursed stone with a broad shallow niche, flags before it, dark road to both sides
def ashlar(x0, x1, y0, y1, z, seed, skip=lambda x, y: False, d=.34):
    g, y, M = rng(seed), y0, []
    while y < y1 - .02:
        h = min(.20 + .10 * g.random(), y1 - y); x = x0 - .3 * g.random()
        while x < x1:
            w = .34 + .40 * g.random(); a, b = max(x, x0), min(x + w, x1)
            if b - a > .05 and not skip((a + b) / 2, y + h / 2): M.append(box(a + .006, b - .006, y + .006, y + h - .006, z - .02 * g.random(), z + d, .022, (3, 2, 1), .012, int(g.integers(1e6)), 7))
            x += w
        y += h
    return M
W0 = 5.05; NX, NY, NR = .0, 1.45, 1.32      # the niche: middle, the arch's spring, its half width
niche = lambda x, y: abs(x - NX) < NR and (y < NY or (x - NX) ** 2 + (y - NY) ** 2 * 1.5 < NR ** 2)
S.add(add(ashlar(-4.6, 4.6, 0, 3.6, W0, 3, niche)), 'stone', '#6d6a66', '#45434a', (0, .5, .5), shine=.10)
S.add(add(ashlar(-1.62, 1.62, 0, 2.9, W0 + .78, 5)), 'stone', '#5f5c5a', '#3c3a42', (0, .5, .5), shine=.10)
V = []      # the arch's own stones
for i in range(13):
    a0, a1 = np.pi * i / 13 + .008, np.pi * (i + 1) / 13 - .008; k = 1 / np.sqrt(1.5)
    q = [(NX + np.cos(a) * r, NY + np.sin(a) * r * k) for r, a in ((NR - .03, a0), (NR + .27, a0), (NR + .27, a1), (NR - .03, a1))]; m = plate([tuple(p) for p in q][::-1] if False else q, .40, .02); V.append(m.move(0, 0, W0 + .12))
S.add(add(V), 'stone', '#7d7870', '#4e4b50', (0, .5, .5), shine=.12)
for s_ in (-1, 1): S.add(add(ashlar(s_ * 1.32 - .16 + s_ * .12, s_ * 1.32 + .16 + s_ * .12, 0, NY, W0 - .05, 8 + s_)), 'stone', '#7d7870', '#4e4b50', (0, .5, .5), shine=.12)
F = []; z = 1.2
while z < 6.2:
    d = .42 + .22 * R.random(); x = -4.4
    while x < 4.4: w = .45 + .5 * R.random(); F.append(box(x + .008, x + w - .008, -.12, .012 * R.random(), z + .008, z + d - .008, .02, (3, 1, 3), .010, int(R.integers(1e6)), 6)); x += w
    z += d
S.add(add(F), 'stone', '#5f5a55', '#3b383c', (0, .5, .5), shine=.14)

def drape(fn, lo, hi, res=.011, c=(LIN, LIND), **k): S.add(sdf(fn, lo, hi, res), 'cloth', c[0], c[1], (0, 300, 0, .12), shine=.04, **k)
b = kit.B()
def lantern(p, top, k): pr.lantern(S, p, top, k)

def BRACKET():      # the lantern on an iron arm let into the jamb
    lantern((-1.02, .62, 4.35), 1.02, 1.5); S.add(add([tube([(-1.02, 1.035, 4.33), (-1.08, 1.05, 4.60), (-1.16, 1.05, 5.02)], .013, 8), tube([(-1.055, 1.03, 4.52), (-1.10, .93, 4.78), (-1.15, .86, 5.00)], .010, 8), box(-1.20, -1.12, .82, 1.10, 4.985, 5.005, .006)]), 'iron', '#3c3a3a', '#5a3a28', shine=.3)

# ---- the pallet, where the wounded sits: a hurdle on two logs, straw tick, one clean sheet: the lower middle belongs to it
PX0, PX1, PZ0, PZ1, PT = -.98, .98, 2.72, 3.42, .30
for z in (PZ0 + .10, PZ1 - .10): S.add(tube([(PX0 - .10, .075, z), (0, .072, z + .01), (PX1 + .10, .075, z)], .062, 12), 'wood', '#5a4028', '#3a2818', (2., 0, .4, .2), shine=.1)
for i in range(9): x = PX0 + .06 + i * (PX1 - PX0 - .12) / 8; S.add(box(x - .085, x + .085, .135, .165, PZ0, PZ1, .006, (1, 1, 6), .004, 40 + i, long='z'), 'wood', '#6b4c30', '#443020', (2., 0, .4, .2), shine=.1)
def tick(p):
    d = s_box(p, ((PX0 + PX1) / 2, .222, (PZ0 + PZ1) / 2), ((PX1 - PX0) / 2 - .02, .070, (PZ1 - PZ0) / 2 - .02), .055); return d + .010 * noise(p * 5.0, 3) - .016 * np.cos((p[..., 0] - PX0) * 9) * .3
S.add(sdf(tick, (PX0 - .05, .12, PZ0 - .06), (PX1 + .05, .36, PZ1 + .06), .012), 'cloth', '#8d7c5c', '#5d5038', (0, 260, 0, .2), shine=.04)
def sheet(p):      # over the tick, hanging down before it in three soft falls
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; fall = .012 * np.sin(x * 21 + 1.4 * np.sin(x * 5)) * np.clip((PZ0 + .02 - z) / .05 + .2, 0, 1)
    d = s_box(p, (-.12, .232, (PZ0 + PZ1) / 2 - .03), (.70, .074, (PZ1 - PZ0) / 2 + .02), .05) + .006 * noise(p * 6, 9) + fall; hem = .115 + .02 * np.sin(x * 4.2 + 1); return smax(d, hem - y, .006)
drape(sheet, (-.90, .08, PZ0 - .10), (.66, .345, PZ1 + .06), .0095)

# ---- what is pressed: three things on the sheet, large enough to be told apart
def things(y, z, xs=(-.62, .02, .60), k=2.1):
    for i, (dx, dz, a) in enumerate(((-.07, .0, 20), (.075, -.02, -35), (.01, .09, 80))): su.roll(b, (xs[0] + dx, y, z + dz), a, r=.037 * k * .62, L=.05 * k * .62, seed=3 + i)
    bowl = lathe([(.0001, .010), (.070, .010), (.086, .018), (.130, .072), (.142, .112), (.134, .114), (.118, .070), (.076, .030), (.0001, .026)], 40, wear=.002, seed=4).move(xs[1], y, z); S.add(bowl, 'wood', '#8a6038', '#5a3c22', (3., 0, .1, .2), shine=.25); S.add(lathe([(.0001, .078), (.119, .078)], 30, cap=False).move(xs[1], y, z), 'plain', '#a8793a', '#6d4a20', shine=.7, gloss=22, ink=.2)
    for i in range(9): g = R.random(3); S.add(ball(.011, .006, .011, 7).move(xs[1] + (g[0] - .5) * .16, y + .080, z + (g[1] - .5) * .14), 'plain', '#6f8a3c' if i % 3 else '#c99a4a', ink=.4)
    for dx, h, c in ((-.075, .21, '#6b1f24'), (.03, .165, '#3f6a52'), (.115, .19, '#8a6a22')): su.bottle(b, (xs[2] + dx, y, z + .05 * (dx < 0)), h=h, r=.047, liquid=c, full=.7, own=.55, seed=int(100 * h), tag=False)
things(PT + .008, 2.96)

def fig(folds, x0=0., z0=3.98, head=True, c=(LIN, LIND), veil=None):
    """a kneeling body under cloth: (robe sdf, the veil over head and shoulders)"""
    def robe(p):
        q = p - A((x0, 0, z0)); a = np.arctan2(q[..., 0], -q[..., 2]); y = q[..., 1]; w = np.clip(1 - y / .75, 0, 1)
        d = smin(s_cap(q, (0, .30, .06), (0, .86, .02), .235, .165), s_ell(q, (0, .13, -.04), (.50, .24, .42)), .16); d = smin(d, s_ell(q, (0, .93, .02), (.235, .105, .135)), .08)
        return d + (.018 * np.sin(a * folds + 2.0 * np.sin(y * 5)) + .010 * np.sin(a * folds * 2.3 + y * 7)) * w + .004 * noise(p * 14, 2)
    drape(robe, (x0 - .60, .005, z0 - .56), (x0 + .60, 1.12, z0 + .46), .012, c)

def arm(sh, el, wr, r=(.050, .070, .095), c=('#b8ab90', '#80745c'), seed=1): tk.sleeve(S, wr, el, sh, c, seed, r, kind='cloth')

def limb(s_, ys, zs, cloth, skin, k, seed):
    """shoulder, elbow a little out, a sleeve to just above the wrist, a forearm coming out of it into the hand on the sheet"""
    w = A((s_ * .245, .372, 3.400)); e = A((s_ * .375, .585, 3.735)); u = (e - w) / np.linalg.norm(e - w); m = w + u * .115
    S.add(tube(np.linspace(w - u * .012, w + u * .24, 8), [.039, .040, .041, .042, .043, .044, .045, .046], 14), 'skin' if cloth[0] != '#8f8470' else 'cloth', *skin, shine=.15); tk.flat_hand(S, (s_ * .245, 3.398), (-s_ * .22, -1), left=s_ > 0, y=.325, skin=skin, k=k)
    tk.sleeve(S, tuple(m), tuple(e), (s_ * .200, ys, zs), cloth, seed, (.060, .074, .098), kind='cloth')

if KIND == 'linen':      # the one who comes with the linen: no face, no word. Every bandage it has ever wound it wears itself
    BRACKET(); fig(9, c=('#8f8470', '#5a5243'))
    def veil(p):
        q = p - A((0, 1.17, 3.86)); a = np.arctan2(q[..., 0], -q[..., 2]); y = q[..., 1]
        d = smin(s_ell(q, (0, .03, .0), (.118, .150, .140)), s_ell(q, (0, -.25, .07), (.285, .16, .20)), .13); d = d + (.011 * np.sin(a * 7 + 1.2 * np.sin(y * 8)) + .006 * np.sin(a * 17 + y * 5)) * np.clip(-y / .22 + .25, .08, 1)
        return smax(d, -(y + .40 + .03 * np.sin(a * 3)), .01)
    drape(veil, (-.34, .76, 3.60), (.34, 1.42, 4.20), .0095, ('#a59a83', '#6a604e'))
    for i, (y, t, rr) in enumerate(((1.255, .10, .137), (1.225, -.14, .141), (1.190, .05, .143), (1.285, -.05, .128))):      # wound over the veil where eyes would be
        a = np.linspace(0, 2 * np.pi, 41)[:-1]; S.add(sweep(np.stack([np.sin(a) * rr * .90, y - .03 + t * .12 * np.sin(a) + .05 * np.cos(a) * -.6, 3.86 - np.cos(a) * (rr + .012)], 1), [(-.002, -.017), (.005, -.014), (.005, .014), (-.002, .017)], closed=True, up=(0, 1, 0)), 'cloth', '#b3a78c', '#776c55', (0, 300, 0, .1), shine=.03)
    for s_ in (-1, 1):
        limb(s_, .92, 3.92, ('#8f8470', '#5a5243'), ('#b3a78c', '#776c55'), 1.45, 3 + s_)
        for j in range(5):      # bound to the knuckles
            t_ = j / 4; c_ = A((s_ * .245, .352, 3.375)) * (1 - t_) + A((s_ * .272, .430, 3.470)) * t_; a = np.linspace(0, 2 * np.pi, 29)[:-1]; S.add(sweep(np.stack([c_[0] + np.cos(a) * (.047 - .002 * j), c_[1] + np.sin(a) * .037, c_[2] - np.sin(a) * .030 + .006 * np.cos(a * 1.0 + j)], 1), [(-.002, -.016), (.0035, -.014), (.0035, .014), (-.002, .016)], closed=True, up=(0, 0, 1)), 'cloth', '#b9ad92' if j % 2 else '#a89c81', '#776c55', (0, 300, 0, .1), shine=.03, ink=.6)
    for i in range(5): su.roll(b, (.78 + .10 * (i % 3), .03 + .085 * (i > 2), 4.10 + .09 * (i % 2)), 20 * i, r=.05, L=.09, seed=20 + i)
elif KIND == 'sister':      # a lay sister of some lost company, gone down after the wounded and never come up
    BRACKET(); fig(8, c=('#5d5346', '#38312a'))
    H = pr.head(3, 7, .0055); t = np.radians(13); pr.lay_head(S, H, (0, 1.245, 3.86), (1, 0, 0), (0, np.cos(t), np.sin(t) * -1), (0, np.sin(t), np.cos(t)), '#b98d70', '#8a8378')
    def wimple(p):
        q = p - A((0, 1.245, 3.87)); a = np.arctan2(q[..., 0], -q[..., 2]); y = q[..., 1]
        d = np.abs(smin(s_ell(q, (0, .035, .028), (.106, .126, .122)), s_ell(q, (0, -.22, .05), (.225, .11, .17)), .11) + .007 * np.sin(a * 9 + y * 9) * np.clip(-y * 6, 0, 1)) - .006
        face = s_ell(q, (0, -.002, -.13), (.066, .092, .12)); return smax(smax(d, -face, .008), -(y + .30 + .02 * np.sin(a * 4)), .008)
    drape(wimple, (-.27, .90, 3.62), (.27, 1.43, 4.10), .0075, ('#cfc3a8', '#92856b'))
    def apron(p): q = p - A((0, 0, 3.98)); d = np.abs(smin(s_cap(q, (0, .30, .06), (0, .80, .02), .250, .185), s_ell(q, (0, .13, -.04), (.515, .255, .435)), .16) + .012 * np.sin(q[..., 0] * 30 + 2 * np.sin(q[..., 1] * 4)) * np.clip(1 - q[..., 1] / .6, 0, 1)) - .006; return smax(smax(d, np.abs(q[..., 0]) - .175 - .10 * np.clip(.6 - q[..., 1], 0, 1), .01), q[..., 2] + .02, .01)
    drape(apron, (-.32, .02, 3.46), (.32, .86, 4.0), .0095, ('#b3a68a', '#776b54'))
    for s_ in (-1, 1): limb(s_, .92, 3.95, ('#5d5346', '#38312a'), ('#b98d70', '#86604a'), 1.32, 5 + s_)
    # her carrying frame, leaned in the niche: bed roll, kettle, herbs drying on the way
    for s_ in (-1, 1): S.add(tube([(.86 + s_ * .17, .0, 4.62), (.86 + s_ * .15, 1.24, 4.95)], .020, 8), 'wood', '#7a5a38', '#4a3420', (2., 0, .2, .2))
    for y in (.32, .70, 1.10): S.add(tube([(.66, y, 4.62 + y * .27), (1.06, y, 4.62 + y * .27)], .017, 8), 'wood', '#7a5a38', '#4a3420', (2., 0, .2, .2))
    S.add(tube([(.60, .84, 4.72), (.86, .83, 4.70), (1.12, .84, 4.72)], .105, 18), 'cloth', '#6a4038', '#432824', (0, 260, 0, .2)); S.add(tube([(.62, .60, 4.66), (.86, .59, 4.64), (1.10, .60, 4.66)], .085, 18), 'cloth', '#79735e', '#4c4838', (0, 260, 0, .2))
    pr.herbs(S, .66, 1.12, 4.80, .30, 3); pr.herbs(S, 1.04, 1.12, 4.80, .27, 5)
else:      # nobody: a bench, a spring, and somebody's care: whoever comes last lays the linen straight for the next
    for x in (-1.0, 1.0): pass
    S.add(box(-1.18, 1.18, .40, .50, 4.55, 5.10, .02, (12, 1, 3), .008, 3), 'stone', '#8a857a', '#56525a', (0, .5, .5), shine=.14)
    for x in (-.85, .0, .85): S.add(box(x - .12, x + .12, 0, .40, 4.66, 5.02, .02, (2, 3, 2), .010, int(50 + x * 9)), 'stone', '#76716a', '#4a474e', (0, .5, .5))
    # the spring: a worn lip in the back wall, a stone basin under it, water standing
    S.add(lathe([(.0001, .50), (.15, .50), (.20, .53), (.27, .66), (.285, .74), (.25, .745), (.21, .68), (.0001, .64)], 40, wear=.006, seed=3).move(.0, 0, 4.80), 'stone', '#8f8a80', '#5a565c', (0, .5, .5), shine=.2); S.add(lathe([(.0001, .712), (.236, .712)], 40, cap=False).move(0, 0, 4.80), 'plain', '#6f98a0', '#31525c', shine=.9, gloss=30, ink=.2)
    S.add(tube([(0, 1.18, 5.80), (0, 1.17, 5.30), (0, 1.13, 5.02)], .055, 12), 'stone', '#8f8a80', '#5a565c', (0, .5, .5)); S.add(tube([(0, 1.12, 5.00), (0, 1.07, 4.93), (0, .92, 4.88), (0, .72, 4.86)], [.018, .016, .013, .014], 9), 'plain', '#b8d4d8', '#6f98a0', shine=.9, gloss=30, ink=.35)
    pr.folded(S, -.72, .50, 4.80, .40, .30, 5, 4, 6, ('#c9bda2', '#b9ad90', '#cfc4ab')); pr.folded(S, .86, .50, 4.80, .34, .28, 3, 6, -8, ('#c9bda2', '#a99c80', '#cfc4ab')); lantern((.70, 1.14, 4.62), 2.30, 1.7)
    # the ones who were here: a row of strokes scratched by the bench, and a staff somebody no longer needed
    for i in range(23): x = -1.02 + (i % 12) * .055 + .012 * R.random(); y = 1.10 - (i // 12) * .16; S.add(tube([(x, y, W0 + .752), (x + .008, y + .10, W0 + .752)], .0042, 5), 'plain', '#c8c0b0', ink=0, shadow=False)
    S.add(tube([(1.10, .0, 4.42), (1.20, .85, 4.80), (1.27, 1.62, 5.08)], [.022, .020, .024], 9), 'wood', '#7a5a38', '#4a3420', (2., 0, .3, .2)); 
    for i, (x, z, c) in enumerate(((-.40, 3.9, '#5a4030'), (-.27, 3.86, '#5a4030'))): S.add(sdf(lambda p, x=x, z=z: smin(s_ell(p, (x, .05, z - .06), (.05, .05, .13)), s_cap(p, (x, .06, z + .04), (x, .22, z + .06), .05, .058), .04), (x - .1, 0, z - .22), (x + .1, .26, z + .14), .009), 'hide', c, '#35241a', shine=.12)
pr.candle(S, -.88, PT, 3.24, h=.10, r=.022, seed=4, k=.9); ts.put_in(S, b)
S.lamp((1.7, 2.6, 2.2), '#8fa4c8', .32, .25, 8, .25); S.lamp((-.35, 1.9, 2.35), '#ffcf98', .85, .12, 8, .35)
px = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
im = S.shot(px, (0, 0, 1600, 1000), spp=1.0); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(sys.argv[2]); print('done', im.shape)
