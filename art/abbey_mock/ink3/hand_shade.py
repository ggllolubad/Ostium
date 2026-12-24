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
