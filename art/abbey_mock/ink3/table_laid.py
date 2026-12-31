"""Where flat writing falls on the real sheets of the keepers' tables (Cole, 2026-12-30: "anytime there is text, I need it to be physicalized in the world ... following the dimensions and curves").
The game writes every page flat, in stage px, and lays it on the page through these nets (scripts/laid_ink.gd): each net gives, for a grid over a flat rectangle, the stage px where that point of the leaf is seen.
    python3 table_laid.py [shop ...]      writes assets/art/hub/tables/<shop>/laid.json; needs no drawing. Run it again when a table_<shop>_lay.py has changed."""
import json, os, sys
import numpy as np
from base import *
import table_shop as ts, table_kit as tk, table_book as tb, table_cam as tc
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '../../../assets/art/hub/tables')


def net(f, x, y, w, h, nx=22, ny=12):
    """flat rectangle -> net; f(x, y) -> a point in the room (metres), arrays in, (..., 3) out"""
    X, Y = np.meshgrid(np.linspace(x, x + w, nx + 1), np.linspace(y, y + h, ny + 1)); return dict(flat=[x, y, w, h], n=[nx, ny], p=f(X, Y))


def leaves(cam, B, o, seed, p, side, top=-12, foot=None):
    """a page of table_book.Open: the text's box p = [x, y, w, h] on the ruled leaf, from the outer line to the inner one, its head over the header line"""
    k = tb.Open(B['w'], B['h'], B['tl'], B['tr'], seed=seed); x0, y0, w = p[0], p[1] + top, p[2]; y1 = p[1] + p[3] if foot is None else foot; ua, ub = (.940, .070) if side < 0 else (.078, .945)
    def f(X, Y):
        u = np.clip(ua + (ub - ua) * (X - x0) / w, .004, 1.); v = .985 + (.085 - .985) * (Y - y0) / (y1 - y0); a, b, c = k.page(side, u, v, .0014); return cam.stage(np.stack([a + o[0], b + o[1], c + o[2]], -1))
    return net(f, x0 - 26, y0 - 4, w + 52, y1 - y0 + 34)


def turned(p, rot, lift=0.0):
    """a loose sheet that lies at an angle: ts.rect's own turn"""
    x, y, w, h = p; cx, cy = x + w / 2, y + h / 2; r = np.radians(rot)
    def f(X, Y): a, b = X - cx, Y - cy; return np.stack([cx + a * np.cos(r) - b * np.sin(r), cy + a * np.sin(r) + b * np.cos(r)], -1)
    return net(f, x, y, w, h, 4, 4)


def lying(T, p):
    """a sheet squared to the table's edge (ts.lies)"""
    a, b, c, d = [np.array(q, float) for q in ts.lies(T, *p)]; x, y, w, h = p
    def f(X, Y): u, v = ((X - x) / w)[..., None], ((Y - y) / h)[..., None]; return (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v
    return net(f, x, y, w, h, 4, 4)


def chapter():
    T = ts.Table('chapter'); L = T.lay; B = L['book']; o = {}
    for k, sd in (('c', 4), ('l', 11)):
        q = T.table.at(*B[k]['at'], L['top']); O = (q[0], L['top'] + .0012, q[2]); o[k] = [leaves(T.table, B, O, sd, B[k]['left'], -1), leaves(T.table, B, O, sd, B[k]['right'], 1)]
    o['note'] = [turned(L['note_r'], 2.2)]; o['slip'] = [lying(T, L['slip'])]
    # the shut books' boards: their names are tooled on them, under the device
    for i, k in enumerate(('works', 'vows', 'callings', 'decks')):
        q = T.table.at(*L['shelf'][k], L['top']); w, h = L['shelf']['size']; s = T.table.scale(q); W, D, t, ry = w / s, h / s * 1.10, (.036, .030, .040, .034)[i], np.radians((2.0, -5.5, 1.4, -1.5)[i]); x0, y0 = L['shelf'][k][0] - w / 2, L['shelf'][k][1] - h / 2
        def f(X, Y, q=q, W=W, D=D, t=t, ry=ry, x0=x0, y0=y0): a, b = ((X - x0) / w - .5) * W, (.5 - (Y - y0) / h) * D; return T.table.stage(np.stack([q[0] + a * np.cos(ry) + b * np.sin(ry), 0 * a + L['top'] + .0012 + t, q[2] - a * np.sin(ry) + b * np.cos(ry)], -1))
        o['shut_' + k] = [net(f, x0, y0, w, h, 4, 4)]
    return o


def guesthouse():
    T = ts.Table('guesthouse'); L = T.lay; B = L['book']; q = T.table.at(*B['at'], L['top']); O = (q[0], L['top'] + .001, q[2]); return dict(c=[leaves(T.table, B, O, 4, B['left'], -1), leaves(T.table, B, O, 4, B['right'], 1)])


def scriptorium():
    import table_scriptorium as X
    def f(x, y): q = X.at_net(x, y); r = X.rise(q[..., 0], q[..., 2]); P = X.O + q[..., 0:1] * X.U + (r[..., None] + .0016) * X.N_ + q[..., 2:3] * X.V_; return X.T.table.stage(P)
    X.at_net = lambda x, y: X.D.table.at(x, y, .055); L = X.LAY; m = 26
    import table_scriptorium_album as Q
    g = lambda X_, Y_: Q.on_slope(np.stack([X_, Y_], -1)); al = [net(Q.net_page(-1, 20, 110, 612, 760), 20, 110, 612, 760, 22, 12), net(Q.net_page(1, 640, 110, 612, 760), 640, 110, 612, 760, 22, 12)]; sl = Q.SLIP; slip = [net(g, *sl, 12, 14)]
    return dict(album=al, aslip=slip, c=[net(f, L['left'][0] - m, L['left'][1] - 14, L['left'][2] + m + 14, L['left'][3] + 40, 26, 12), net(f, L['right'][0] - 14, L['right'][1] - 14, L['right'][2] + m + 14, L['right'][3] + 40, 26, 12)])


ALL = dict(chapter=chapter, guesthouse=guesthouse, scriptorium=scriptorium)
if __name__ == '__main__':
    for s in sys.argv[1:] or ALL:
        d = ALL[s]()
        for k, L in d.items():
            for q in L: q['p'] = np.round(np.asarray(q['p']).reshape(-1), 1).tolist()
        json.dump(d, open(os.path.join(OUT, s, 'laid.json'), 'w'), separators=(',', ':')); print(s, {k: len(v) for k, v in d.items()})
