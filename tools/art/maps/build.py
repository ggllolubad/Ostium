"""build.py <S> <world|all> ... [-o dir]: every world's map as the game takes it: <world>.webp, the lit sheet with its shadow on clear ground, and its place on the stage (rects.json)"""
import sys, time, importlib, traceback; import mk; from mk import *
ALL = 'drowned mire baths pits foundry coast fleet rime barrow hive spire silence pyre garden sky'.split(); FOUR = ('drowned', 'pyre', 'silence', 'hive')
def make(w, S):
    if w in FOUR: m = importlib.import_module('w_' + w); return m.make(S), getattr(m, 'LIGHT', {}), getattr(m, 'LAY', {}), getattr(m, 'before', None), getattr(m, 'after', None)
    import w_new; return w_new.MAKE[w](S), w_new.LIGHTS[w], dict(reach=1.1), None, None
def picture(w, S):
    s, li, la, be, af = make(w, S); light(s, **li); o = []; s.x0 += OF[0]; s.y0 += OF[1]
    for v in (0., 1.):
        im = np.full((int(1020 * S), int(1700 * S), 3), v, F32); im = be(im, s, S) if be else im; im = lay(im, s, **la); im = af(im, s, S) if af else im; o.append(im)
    a = 1 - np.clip((o[1] - o[0]).mean(-1), 0, 1); a[a < .012] = 0; c = np.clip(o[0] / np.maximum(a, 1e-3)[..., None], 0, 1); c[a == 0] = 0; ys, xs = np.nonzero(a > .02); q = int(2 * S); x0, y0, x1, y1 = max(0, xs.min() - q) // 4 * 4, max(0, ys.min() - q) // 4 * 4, min(a.shape[1], xs.max() + q), min(a.shape[0], ys.max() + q); x1 -= (x1 - x0) % 4; y1 -= (y1 - y0) % 4
    return np.dstack([c, a])[y0:y1, x0:x1], [round(float(v), 3) for v in (x0 / S - OF[0], y0 / S - OF[1], (x1 - x0) / S, (y1 - y0) / S)]
if __name__ == '__main__':
    a = sys.argv[1:]; O = '/home/claude/ostium/assets/art/map/worlds/'; 
    if '-o' in a: i = a.index('-o'); O = a[i + 1]; del a[i:i + 2]
    S = float(a[0]); ws = ALL if a[1] == 'all' else a[1:]; os.makedirs(O, exist_ok=True); pass
    for w in ws:
        t = time.time()
        try: im, r = picture(w, S)
        except Exception: traceback.print_exc(limit=-3); print('FAILED', w, flush=True); continue
        Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{O}/{w}.webp', quality=90, method=4, alpha_quality=92); json.dump(r, open(f'{O}/{w}.json', 'w')); print(w, im.shape[1::-1], r, round(time.time() - t, 1), 's', os.path.getsize(f'{O}/{w}.webp') // 1024, 'KB', flush=True)
