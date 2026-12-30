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
def sheet(p):      # laid over the tick: thin, its folds from the chest still in it, hanging down before it in small falls
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; drop = np.clip((PZ0 + .015 - z) / .04, 0, 1); fall = (.011 * np.sin(x * 34 + 2.2 * np.sin(x * 6)) + .006 * np.sin(x * 71 + 1)) * drop
    fold = sum(.0052 * np.exp(-((x - c + .006 * np.sin(z * 9)) / .008) ** 2) for c in (-.58, -.30, -.02, .26)) + .0045 * np.exp(-((z - 3.09 + .005 * np.sin(x * 8)) / .008) ** 2)
    d = s_box(p, (-.12, .234, (PZ0 + PZ1) / 2 - .03), (.70, .082, (PZ1 - PZ0) / 2 + .015), .028) + .003 * noise(p * 9, 9) + fall - fold * (1 - drop); hem = .122 + .006 * np.sin(x * 9 + 1) + .004 * noise(p * 40, 3); return smax(d, hem - y, .003)
drape(sheet, (-.90, .08, PZ0 - .10), (.66, .36, PZ1 + .06), .0075, ('#bfb294', '#847760'))

# ---- what is pressed: three things on the sheet, large enough to be told apart
def roll_(c, deg, r, L, seed):
    """a bandage wound tight and lying on its side: its end shows the turns, its last hand's breadth lies loose"""
    a = np.radians(deg); ax = A((np.cos(a), 0, np.sin(a))); n = A((-np.sin(a), 0, np.cos(a))); up = A((0, 1., 0)); t = np.linspace(0, 6.283 * 4.5, 90); g = rng(seed); W = []
    wind = lambda w: np.stack([c + ax * w * L / 2 + (n * np.cos(q) + up * np.sin(q)) * (r * (1 - .80 * q / t[-1])) for q in t])
    S.add(tube([c - ax * L * .47, c - ax * L * .2, c + ax * L * .2, c + ax * L * .47], [r * .955, r * 1.0, r * .99, r * .955], 24), 'cloth', '#c4b697', '#85785e', (0, 420, 0, .14), shine=.03)
    for w in (-1, 1): S.add(tube(wind(w * .955), .0030, 4), 'cloth', '#d2c6a8', '#8d8068', ink=.55, shine=0)
    for w in (-.55, -.05, .42): S.add(tube([c + ax * (w * L / 2 + .006 * np.sin(q * 2 + w * 9)) + (n * np.cos(q) + up * np.sin(q)) * r * 1.004 for q in np.linspace(.2, 3.4, 16)], .0012, 4), 'plain', '#8d8064', ink=0, shadow=False)
    f = c + n * -r * .2 - up * (r - .004); tail = lambda u, v: tuple((f[k] + n[k] * -(r * .6 + .10 * u) + ax[k] * L * .94 * (v - .5) + up[k] * (.004 + .010 * np.sin(u * 5 + seed) * u)) for k in range(3)); S.add(thick(grid(tail, 12, 6), .003), 'cloth', '#c4b697', '#85785e', (0, 420, 0, .14), shine=.03)


def vial(x, y, z, prof, c, c2):
    """a bottle of thick old glass with something in it; a stopper of wax and rag"""
    m = lathe(prof, 34, wear=.0015, seed=int(abs(x) * 90)).move(x, y, z); S.add(m, 'plain', c, c2, shine=.95, gloss=26, ink=.8); h = prof[-1][1]; r = prof[-1][0]
    S.add(lathe([(.0001, h - .004), (r * .86, h - .004), (r * .80, h + .026), (.0001, h + .030)], 16, wear=.002, seed=2).move(x, y, z), 'wood', '#8a6a44', '#5a4028', (30., 0, .1, .2)); q = [(x + np.cos(t) * (r + .002), y + h - .014, z + np.sin(t) * (r + .002)) for t in np.linspace(0, 6.283, 17)[:-1]]; S.add(tube(q, .003, 5, closed=True), 'cloth', '#b39a60', '#7a643a')
    p = [(max(a - .0, .001) * 1.004, b_) for a, b_ in prof if .02 < b_ < prof[-3][1]]; S.add(tube([(x - p[k][0] * .62, y + p[k][1], z - p[k][0] * .79) for k in range(len(p))], .0032, 5), 'plain', '#d9cfae', ink=0, shadow=False) if len(p) > 1 else None


def things(y, z, xs=(-.56, .02, .62), k=2.5):
    for i, (dx, dz, a, h, rr) in enumerate(((-.095, .02, 24, .058, .058), (.075, -.05, -28, .054, .054), (-.005, .10, 66, .050, .050), (-.01, .03, -8, .150, .046))): roll_(A((xs[0] + dx, y + h, z + dz)), a, rr, .17 - .012 * i, 5 + i)
    bowl = lathe([(.0001, .010), (.070, .010), (.086, .018), (.130, .072), (.142, .112), (.134, .114), (.118, .070), (.076, .030), (.0001, .026)], 40, wear=.002, seed=4).move(xs[1], y, z - .04); S.add(bowl, 'wood', '#8a6038', '#5a3c22', (3., 0, .1, .2), shine=.25); S.add(lathe([(.0001, .078), (.119, .078)], 30, cap=False).move(xs[1], y, z - .04), 'plain', '#a8793a', '#6d4a20', shine=.7, gloss=22, ink=.2)
    for i in range(9): g = R.random(3); S.add(ball(.011, .006, .011, 7).move(xs[1] + (g[0] - .5) * .16, y + .080, z - .04 + (g[1] - .5) * .14), 'plain', '#6f8a3c' if i % 3 else '#c99a4a', ink=.4)
    vial(xs[2] - .13, y, z + .03, [(.0001, 0), (.040, 0), (.046, .010), (.046, .135), (.036, .165), (.017, .182), (.017, .225), (.024, .232)], '#7a2a22', '#3c1512')      # a tall one, red to the shoulder
    y = y - .018      # these stand on the tick, not on the sheet
    vial(xs[2] + .02, y, z - .06, [(.0001, 0), (.055, 0), (.074, .022), (.076, .058), (.058, .092), (.022, .108), (.020, .136), (.027, .142)], '#46623e', '#22321e')      # a squat one
    pot = lathe([(.0001, 0), (.052, 0), (.066, .030), (.066, .070), (.052, .088), (.056, .096)], 34, wear=.002, seed=6).move(xs[2] + .17, y, z + .02); S.add(pot, 'stone', '#a08a6a', '#5e4c38', (0, .8, .4), shine=.25); S.add(sdf(lambda p: s_ell(p - A((xs[2] + .17, y + .098, z + .02)), (0, 0, 0), (.068, .020, .068)) + .004 * np.sin(np.arctan2(p[..., 2] - z - .02, p[..., 0] - xs[2] - .17) * 11), (xs[2] + .08, y + .06, z - .08), (xs[2] + .26, y + .13, z + .12), .006), 'cloth', '#b9a883', '#7c6c50', (0, 500, 0, .1)); S.add(tube([(xs[2] + .17 + np.cos(t) * .061, y + .088, z + .02 + np.sin(t) * .061) for t in np.linspace(0, 6.283, 25)[:-1]], .0045, 6, closed=True), 'cloth', '#7a3422', '#4e2016')      # salve, a rag tied over it
things(PT + .016, 2.98)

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
    S.add(tube(np.linspace(w - u * .012, w + u * .24, 8), [.039, .040, .041, .042, .043, .044, .045, .046], 14), 'skin' if cloth[0] != '#665c4c' else 'cloth', *skin, shine=.15); tk.flat_hand(S, (s_ * .245, 3.398), (-s_ * .22, -1), left=s_ > 0, y=.325, skin=skin, k=k)
    tk.sleeve(S, tuple(m), tuple(e), (s_ * .200, ys, zs), cloth, seed, (.060, .074, .098), kind='cloth')

def PLACE(boots=True):      # nobody: a bench, a spring, and somebody's care: whoever comes last lays the linen straight for the next
    for x in (-1.0, 1.0): pass
    S.add(box(-1.18, 1.18, .40, .50, 4.55, 5.10, .02, (12, 1, 3), .008, 3), 'stone', '#8a857a', '#56525a', (0, .5, .5), shine=.14)
    for x in (-.85, .0, .85): S.add(box(x - .12, x + .12, 0, .40, 4.66, 5.02, .02, (2, 3, 2), .010, int(50 + x * 9)), 'stone', '#76716a', '#4a474e', (0, .5, .5))
    # the spring: a worn lip in the back wall, a stone basin under it, water standing
    S.add(lathe([(.0001, .50), (.15, .50), (.20, .53), (.27, .66), (.285, .74), (.25, .745), (.21, .68), (.0001, .64)], 40, wear=.006, seed=3).move(.0, 0, 4.80), 'stone', '#8f8a80', '#5a565c', (0, .5, .5), shine=.2); S.add(lathe([(.0001, .712), (.236, .712)], 40, cap=False).move(0, 0, 4.80), 'plain', '#6f98a0', '#31525c', shine=.9, gloss=30, ink=.2)
    S.add(tube([(0, 1.18, 5.80), (0, 1.17, 5.30), (0, 1.13, 5.02)], .055, 12), 'stone', '#8f8a80', '#5a565c', (0, .5, .5)); S.add(tube([(0, 1.12, 5.00), (0, 1.07, 4.93), (0, .92, 4.88), (0, .72, 4.86)], [.018, .016, .013, .014], 9), 'plain', '#b8d4d8', '#6f98a0', shine=.9, gloss=30, ink=.35)
    pr.folded(S, -.72, .50, 4.80, .40, .30, 5, 4, 6, ('#c9bda2', '#b9ad90', '#cfc4ab')); pr.folded(S, .86, .50, 4.80, .34, .28, 3, 6, -8, ('#c9bda2', '#a99c80', '#cfc4ab')); lantern((.70, 1.14, 4.62), 2.30, 1.7)
    # the ones who were here: a row of strokes scratched by the bench, and a staff somebody no longer needed
    x = -1.04      # in fives, by many hands: some deep, some hardly there
    for i in range(23):
        five = i % 5 == 4; h = .085 + .03 * R.random(); y = 1.12 - .17 * (i // 15) + .01 * R.random(); x = -1.04 if i == 15 else x; q = [(x, y, W0 + .751), (x + .010 * (R.random() - .3), y + h, W0 + .751)] if not five else [(x - .175, y + .015, W0 + .750), (x - .01, y + h, W0 + .750)]; x += .040 if not five else .045; S.add(tube(q, [.0050, .0022], 5), 'plain', ('#b5aa96', '#9c9180', '#c2b8a4')[i % 3], ink=0, shadow=False)
    S.add(tube([(1.34, .0, 4.30), (1.36, .85, 4.66), (1.38, 1.62, 4.98)], [.022, .020, .024], 9), 'wood', '#7a5a38', '#4a3420', (2., 0, .3, .2)); 
    for i, (x, z, ry) in enumerate(((-.44, 4.02, -12), (-.22, 4.06, 9)) if boots else ((-1.06, 4.16, -14), (-.84, 4.20, 7))):      # a pair of boots set side by side, toes to us, their shafts fallen over
        t = np.radians(ry); loc = lambda p, x=x, z=z, t=t: np.stack([(p[..., 0] - x) * np.cos(t) - (p[..., 2] - z) * np.sin(t), p[..., 1], (p[..., 0] - x) * np.sin(t) + (p[..., 2] - z) * np.cos(t)], -1)
        def boot(p, i=i): q = loc(p); y = q[..., 1]; d = smin(s_ell(q, (0, .045, -.13), (.055, .048, .10)), s_cap(q, (0, .055, .02), (0, .10, .06), .056, .058), .05); d = smin(d, s_cap(q, (0, .10, .06), ((.05, -.06)[i], .30, .07), .056, .070), .04); d = smax(d, -s_cap(q, ((.045, -.055)[i], .27, .07), ((.06, -.07)[i], .36, .07), .054, .062), .006); return smax(smax(d, -y + .012, .004), y - .315 - .02 * np.sin(q[..., 0] * 30), .008) + .004 * np.sin(y * 70) * np.clip((y - .10) * 9, 0, 1)
        S.add(sdf(boot, (x - .16, 0, z - .28), (x + .16, .36, z + .18), .0075), 'leather', '#6b4830', '#38241a', shine=.12); S.add(sdf(lambda p: s_box(loc(p), (0, .010, -.055), (.050, .008, .155), .006), (x - .13, 0, z - .28), (x + .13, .03, z + .16), .007), 'leather', '#2e2018', '#1c130e')

if KIND == 'linen':      # the one who comes with the linen: no face, no word. Every bandage it has ever wound it wears itself
    PLACE(False); fig(9, c=('#665c4c', '#3c352b'))
    def veil(p):
        q = p - A((0, 1.17, 3.86)); a = np.arctan2(q[..., 0], -q[..., 2]); y = q[..., 1]
        d = smin(s_ell(q, (0, .03, .0), (.118, .150, .140)), s_ell(q, (0, -.25, .07), (.285, .16, .20)), .13); d = d + (.011 * np.sin(a * 7 + 1.2 * np.sin(y * 8)) + .006 * np.sin(a * 17 + y * 5)) * np.clip(-y / .22 + .25, .08, 1)
        # a face pressed into the cloth: brow, the nose's ridge, the cheeks, the hollow under the lip; the cloth draws tight from the brow to the jaw
        f = lambda c, r: s_ell(q, c, r); d = smin(d, f((0, -.020, -.142), (.016, .044, .026)), .030); d = smin(d, f((0, -.098, -.118), (.036, .030, .032)), .034)
        for s_ in (-1, 1): d = smin(d, f((s_ * .048, -.040, -.104), (.032, .026, .036)), .030)
        d = smax(d, -f((0, -.076, -.166), (.026, .010, .026)), .014)
        return smax(d, -(y + .40 + .03 * np.sin(a * 3)), .01)
    drape(veil, (-.34, .76, 3.60), (.34, 1.42, 4.20), .0095, ('#a89d86', '#655b4a'))
    for i, (y, t, rr) in enumerate(((1.268, .10, .134), (1.240, -.16, .139), (1.214, .06, .143), (1.292, -.05, .125))):      # wound over the veil where eyes would be
        a = np.linspace(0, 2 * np.pi, 41)[:-1]; S.add(sweep(np.stack([np.sin(a) * rr * .90, y - .03 + t * .12 * np.sin(a) + .05 * np.cos(a) * -.6, 3.86 - np.cos(a) * (rr + .012)], 1), [(-.002, -.017), (.005, -.014), (.005, .014), (-.002, .017)], closed=True, up=(0, 1, 0)), 'cloth', '#b3a78c', '#776c55', (0, 300, 0, .1), shine=.03)
    for s_ in (-1, 1):
        limb(s_, .92, 3.92, ('#665c4c', '#3c352b'), ('#b3a78c', '#776c55'), 1.45, 3 + s_)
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
else: PLACE()
S.add(lathe([(.0001, .004), (.050, .004), (.072, .010), (.078, .022), (.073, .024), (.060, .012), (.0001, .009)], 32, wear=.002, seed=2).move(-.88, PT, 3.24), 'iron', '#6d6f76', '#5e3a26', shine=.3); pr.candle(S, -.88, PT + .008, 3.24, h=.10, r=.022, seed=4, k=.9); ts.put_in(S, b)
S.lamp((1.7, 2.6, 2.2), '#8fa4c8', .32, .25, 8, .25); S.lamp((-.35, 1.9, 2.35), '#ffcf98', .85, .12, 8, .35)
px = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
im = S.shot(px, (0, 0, 1600, 1000), spp=1.0); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(sys.argv[2]); print('done', im.shape)
