"""The slips by which Sister Wenna knows her patients (2026-12-24): a strip of vellum with a loop of cord, one a head; ward_0 .. ward_3, and ward_on_0 .. 3 for the one whose sheet lies before her,
a red ribbon through it. Names are written on them by the game. Made for table_infirmarium.py."""
from kit import *
import kit, table_kit as tk


def _slip(k, on):
    @model(('ward_on_%d' if on else 'ward_%d') % k, turn=0, size=1.0)
    def _(b):
        w, h = .214, .0525; r = rng(k * 7 + 3); j = lambda v: v + r.normal() * .0012; P = [(-w, j(-h * .62)), (-w + .016, j(-h)), (-.04, j(-h - .001)), (w, j(-h)), (j(w + .001), 0), (w, j(h)), (.05, j(h + .001)), (-w + .016, j(h)), (-w, j(h * .62))]
        f = lambda x, z: .0012 * (1 + fbm(np.stack([x * 14, z * 14, 0 * x + k], -1), 5, 2)) + .0060 * np.clip((x - w + .040) / .040, 0, 1) ** 2 * (1 if k % 2 else .4) + .0030 * np.clip((np.abs(z) - h + .016) / .016, 0, 1) ** 2
        b.add(tk.sheet(tk.ragged(P, .010, .0010, k + 2), .0010, .0012, f, .010, k, .0016), 'hide', *(('#d2be90', '#ab9466') if on else (('#c3ae7f', '#9c875a'), ('#bba676', '#947f53'), ('#c6b288', '#a08c62'), ('#b7a47a', '#8f7c54'))[k]), shine=.05, ink=.85)
        hx = -w + .016; b.leather(ringy((hx, .0060, 0), .0062, .0019), ('#7a3422', '#4e2016')); c = ('#9c2a24', '#5e1614') if on else ('#a08a58', '#6c5a36')
        for d in (-1, 1): b.cord(tube(smooth_path([(hx, .0062, 0), (hx - .014, .0100, d * .006), (hx - .030, .0070, d * .004), (hx - .040, .0045, d * .001)], 5), .0021 if on else .0017, 6), c)
        if on:       # the ribbon's two tails over the end of the slip
            for d, l in ((-1, .052), (1, .044)): P_ = smooth_path([(hx, .0085, 0), (hx + .010, .0120, d * .016), (hx + .020, .0085, d * .034), (hx + .016, .0070, d * l)], 6); b.cloth(sweep(P_, [(-1, -.14), (1, -.14), (1, .14), (-1, .14)], .0062, up=(0, 1, 0)), ('#8e2620', '#541412'), 300, 0)


for k in range(4): _slip(k, False); _slip(k, True)
