"""A ruler's thing as it lies on the floor beside its ruler, and under it the same thing as a trophy from four sides (2026-12-24). One picture a thing, for looking and for the reviewer.
    python3 tools/art/items3d/four.py <out folder> [--px 2.2] [--turns 0,90,180,270] <ids or prefixes with *>        on GitHub: cmd NAME python3 tools/art/items3d/four.py /tmp/shots/NAME --px 2.6 ids"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import traceback
from multiprocessing import Pool
from PIL import Image
import sheet as sh, shoot, kit
sh.FG = ['plain', '#75767a', '#57585c', [0, 0, 0]]      # a floor without cracks of its own: they get into the shadow


def one(a):
    i, px, T, out = a
    try:
        r = sh.on_floor((i, px)); assert not isinstance(r[1], str), r[1][-900:]; f = r[1]; s = []
        for k in T: im, _, w = shoot.quiet(shoot.shoot, sh.RJ, i, dict(at=[800, 640], y=0.0, m=.55, ground=sh.FG), px * .56, turn=k); q = Image.fromarray(im); c = Image.new('RGB', (q.width + 12, q.height + 12), (92, 90, 88)); c.paste(q, (6, 6), q); s.append(c)
        rows, W = [[]], f.width
        for c in s: rows.append([]) if rows[-1] and sum(x.width for x in rows[-1]) + c.width > W else None; rows[-1].append(c)
        o = Image.new('RGB', (W, f.height + sum(max(c.height for c in g) for g in rows if g)), (92, 90, 88)); o.paste(f, (0, 0)); y = f.height
        for g in rows:
            x = 0
            for c in g: o.paste(c, (x, y)); x += c.width
            y += max([c.height for c in g] or [0])
        o.save(f'{out}/{i}.jpg', quality=91); return i, 'ok %d x %d' % o.size
    except Exception: return i, 'FAIL\n' + traceback.format_exc()[-1200:]


if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: (a.pop(a.index(k) + 1), a.remove(k))[0] if k in a else d
    px, T, out = float(opt('--px', 2.2)), [float(x) for x in opt('--turns', '0,90,180,270').split(',')], a[0]; os.makedirs(out, exist_ok=True); ids = [k for k in kit.MODELS if any(k == q or (q.endswith('*') and k.startswith(q[:-1])) for q in a[1:])]
    with Pool(int(os.environ.get('ITEMS_JOBS', os.cpu_count()))) as P:
        for i, t in P.imap(one, [(i, px, T, out) for i in ids]): print(i, t, flush=True)
