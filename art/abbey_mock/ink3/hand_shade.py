"""The dark a hand makes on the wood it lies on (reviewer, 2026-12-24: "the table's edge meets the hand without a trace"), for tables where table_shop.palms cannot measure it: a sloped desk's shelf (Scriptorium), a case's lid (Sacristy)."""
import numpy as np
from geo import *
import table_folk as fk


def under(S, o, fwd, left, y, k=1.0, curl=.35, spread=1.0, bony=.6, fat=1.0, a=.62, c='#0a0604'):
    """o (x, z) the wrist, as given to table_folk.hand; y the wood's own height; a how dark (0 while the hand is still in the air)"""
    if a < .02: return
    F = A((fwd[0], 0, fwd[1]), float); F /= np.linalg.norm(F); X = np.cross((0, 1, 0), F) * (-1 if left else 1); _, J, T = fk.hand_f(curl, spread, bony, fat); put = lambda x, z, r, q: S.stains.append((*(A((o[0], y, o[1])) + (X * x + F * z) * k), r * k, q * a, c))
    for b, m, n, e, r, d in J:
        for p, q in ((e, 1.), ((e + n) / 2, 1.), (n, .9), (m, .8)): put(p[0], p[2] + .004, .0215, q)
    for p in (T[3], (T[3] + T[2]) / 2, T[2]): put(p[0], p[2] + .003, .0215, .95)
    for x, z, r in ((0, .060, .060), (0, .020, .055), (0, -.025, .047), (0, -.070, .050)): put(x, z, r, .8)


def wrist(S, j0, j1, w, el, o, y, fwd, k=1.0, fat=1.0, r=(.0268, .043)):
    """hand and forearm are two solids, and the pen draws their seam as a line across the wrist. They become one thing, and over the place where they meet lies one skin that stands a hair over both and sinks into them at its ends.
    j0, j1: where the hand and the forearm stand in S.meshes; w: what table_folk.hand gave back; o, y, fwd, k, fat: as given to it; r: the forearm's own"""
    h_, fa = S.meshes[j0], S.meshes[j1]; fa[0].P[:] = h_[0].P[0]; h_[0].P[:] = h_[0].P[0]; S.meshes[j1] = (fa[0], h_[1], *fa[2:])
    F = A((fwd[0], 0, fwd[1]), float); F /= np.linalg.norm(F); o, w, el = A((o[0], y, o[1]), float), A(w, float), A(el, float); d = (el - w) / np.linalg.norm(el - w); a, b = o + (F * -.055 + (0, .024, 0)) * k, o + (F * .010 + (0, .0205, 0)) * k; c = w + (el - w) * .35
    f = lambda p: smin(s_cap(p, a, b, .0255 * fat * k, .0245 * fat * k), s_cap(p, w - d * .012, c, r[0], r[1] * .9), .026) - np.maximum(.0012 * (1 - (((p - w) @ d - .012) / (.046 * k)) ** 2), -.004)
    m = sdf(f, np.minimum(w, w + d * .1) - .07, np.maximum(w, w + d * .1) + .07, .0028); m.P[:] = h_[0].P[0]; S.meshes.append((m, h_[1], *h_[2:]))
