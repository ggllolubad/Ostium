"""What lies on the floor after a fight, besides gear and runes (2026-12-23): gold coins and the company's purse, open on its side.
    python3 tools/art/items3d/spoils.py <table.json> [--out dir] [--place a,b] <ids>      as shoot.py, with these models known as well
ids: coin_gold_1..4 (one coin as it may come to lie), coins_gold (a stack of ten, tumbled a little), purse_open (its mouth to the right)."""
import os, sys, runpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kit import *
from geo import *

GOLD = ('#b98a34', '#7c5a22')


def coin(r=.024, th=.0040, seed=1):
    """struck by hand: not quite round, a worn rim, a cross with split ends in a ring of beads -> (disc, what stands out)"""
    q = rng(seed); a0 = q.random() * 6.28
    d = lathe([(.0001, 0), (r * .95, 0), (r, th * .3), (r, th * .75), (r * .96, th * 1.05), (r * .87, th * 1.02), (r * .84, th * .84), (.0001, th * .80)], 40, crease=.6)
    an = np.arctan2(d.V[:, 2], d.V[:, 0]); k = 1 + .030 * np.cos(3 * an + a0) + .018 * np.cos(5 * an + a0 * 2) - .05 * np.exp(-((np.angle(np.exp(1j * (an - a0)))) / .22) ** 2)
    d.V[:, 0] *= k; d.V[:, 2] *= k
    y = th * .84; L = []
    for i in range(4):
        L.append(rbox(r * .60, th * .30, r * .15, .0004).move(r * .28, y, 0).rot('y', 90 * i))
        for s in (-1, 1): L.append(rbox(r * .22, th * .28, r * .11, .0004).rot('y', s * 38).move(r * .60, y, s * r * .07).rot('y', 90 * i))
    for i in range(22):
        b = lathe([(r * .040, 0), (r * .030, th * .14), (.0001, th * .18)], 6, crease=-1); t = i * 2 * np.pi / 22; L.append(b.move(np.cos(t) * r * .77, y, np.sin(t) * r * .77))
    return d, add(L).rot('y', q.random() * 90)


def put_coin(b, r=.024, seed=1, at=(0, 0, 0), tilt=(0, 0), turn=0):
    for m, c in zip(coin(r, seed=seed), (GOLD, ('#d0a24a', '#93702e'))):
        m = m.rot('y', turn).rot('x', tilt[0]).rot('z', tilt[1]).move(*at); b.brass(m, .06, c, gloss=16, shine=1.0)


for n, (tl, tn) in enumerate([((0, 0), 10), ((4, -3), 55), ((-6, 5), 130), ((13, 6), 205)]):
    def f(b, tl=tl, tn=tn, n=n):
        lift = .024 * (abs(np.sin(np.radians(tl[0]))) + abs(np.sin(np.radians(tl[1]))))
        put_coin(b, seed=3 + n, at=(0, lift, 0), tilt=tl, turn=tn)
    model(f'coin_gold_{n + 1}', size=1.0)(f)


@model('coins_gold', size=1.35)
def coins(b):
    q = rng(8); x = z = 0.
    for k in range(10):
        x += q.normal() * .0016; z += q.normal() * .0016
        put_coin(b, seed=20 + k, at=(x, k * .0043, z), turn=q.random() * 360, tilt=(q.normal() * .8, q.normal() * .8))


@model('purse_open', turn=0, size=1.0)
def purse(b):
    """a bag of soft hide on its side: the belly slumped, the neck gathered in pleats, the drawstring let out, the mouth fallen open"""
    def pl(p):                           # pleats: strong at the neck, gone on the belly
        a = np.arctan2(p[..., 2], p[..., 1] - .055); t = np.clip((p[..., 0] - .00) / .11, 0, 1) * np.clip((.26 - p[..., 0]) / .05, .55, 1)
        return (.0052 * np.abs(np.sin(a * 5.5 + 1.1 * noise(p * 14, 3))) + .0022 * np.sin(a * 17 + p[..., 0] * 30)) * t
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]
        r = np.array([.135, .078, .120]); q = (p - np.array([-.035, .066, .004])) / r; e = (np.linalg.norm(q, axis=-1) - 1) * .080 + .006 * noise(p * 11, 5)
        nk = s_cap(p, np.array([.07, .058, .0]), np.array([.150, .055, .004]), .046, .050); fl = s_cap(p, np.array([.165, .052, .004]), np.array([.205, .078, .006]), .050, .074)
        d = smin(smin(e, nk, .05), fl, .035) - pl(p)
        inn = s_cap(p, np.array([.13, .056, .003]), np.array([.29, .118, .006]), .041, .078)
        d = np.maximum(d, -inn); d = np.maximum(d, x + .35 * (y - .07) - .222 - .011 * np.sin(np.arctan2(z, y - .05) * 3 + 1) - .004 * noise(p * 40, 6))
        return np.maximum(d, -y + .0005)
    m = sdf(f, np.array([-.19, -.004, -.16]), np.array([.26, .16, .16]), .0027); b.leather(m, ('#7a4c2c', '#4a2c1a'), shine=.03)
    a = np.linspace(0, 2 * np.pi, 34); P = np.stack([.112 + .004 * np.sin(a * 3), .057 + np.cos(a) * .0545, .002 + np.sin(a) * .0545], 1); P = P[P[:, 1] > -.004]
    b.cord(tube(P, .0052, 8), ('#a08a58', '#6e5c38'))
    for s, Q in ((1, [(.112, .070, -.050), (.10, .030, -.085), (.06, .006, -.130), (.115, .005, -.185), (.19, .006, -.175)]), (-1, [(.118, .060, -.054), (.135, .022, -.088), (.175, .006, -.120), (.235, .005, -.110)])):
        b.cord(tube(smooth_path(np.array(Q), 8), .0046, 7), ('#a08a58', '#6e5c38')); e = Q[-1]
        b.brass(lathe([(.0001, 0), (.0075, .004), (.0085, .011), (.005, .018), (.0001, .020)], 10, crease=-1).rot('z', -90).move(e[0] - .004, .008, e[2]), .1)
    # stitches down the seam and a patch: it has been to the bottom before
    for k in range(7): b.cord(rod(-.004, .010, .0018, y=.0).rot('y', 78).move(-.115 + k * .026, .134 - .0011 * (k - 2.2) ** 2 * 3.0, -.030 + .003 * k), ('#c2ab76', '#8a744a'))


if __name__ == '__main__':
    sys.argv[0] = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shoot.py'); runpy.run_path(sys.argv[0], run_name='__main__')
