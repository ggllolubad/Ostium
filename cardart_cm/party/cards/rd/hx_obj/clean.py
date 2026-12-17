#!/usr/bin/env python3
# clean.py: fill the void hole the object pipeline punches in each Hexweaver cut-out, so the object can be used as a
# clean prop. The hole is filled with a copy of the object's own surface from the best-matching place nearby (the
# translation whose surroundings agree best with the hole's surroundings), blended at the seam; lines that crossed the
# hole are then redrawn by hand per object. Writes CM/party/cards/rd/hx_obj/<id>.png (same size as the cut-out, so
# meta.json and traces still apply).
import sys, numpy as np, cv2
from PIL import Image
OBJ = '/home/claude/ostium/build/emblem2/_objcut/'
OUT = '/home/claude/cardart_cm/party/cards/rd/hx_obj/'
EL = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1))
def hole(a, seed, grow=5):
    m = (a < 60).astype(np.uint8); n, lab = cv2.connectedComponents(m, connectivity=8); l = lab[seed[1], seed[0]]
    if l == 0: raise SystemExit(f'seed {seed} not in a hole')
    h = (lab == l).astype(np.uint8)
    if h[0].any() or h[-1].any() or h[:, 0].any() or h[:, -1].any(): raise SystemExit('hole touches the border: not a hole')
    return cv2.dilate(h, EL(grow))
def best_shift(im, m, ring=14, reach=320, step=2, ok=None):
    # the translation (dx, dy) for which the object's surface round the shifted hole best matches the surface round the hole
    H, W = m.shape; rgb = im[..., :3].astype(np.float32); solid = (im[..., 3] > 250)
    rg = (cv2.dilate(m, EL(ring)) > 0) & (m == 0) & solid; big = cv2.dilate(m, EL(ring)) > 0
    ys, xs = np.where(rg); bys, bxs = np.where(big); best = None
    for dy in range(-reach, reach + 1, step):
        for dx in range(-reach, reach + 1, step):
            if ok and not ok(dx, dy): continue
            y2 = bys + dy; x2 = bxs + dx
            if y2.min() < 0 or x2.min() < 0 or y2.max() >= H or x2.max() >= W: continue
            if not solid[y2, x2].all() or m[y2, x2].any(): continue
            d = rgb[ys + dy, xs + dx] - rgb[ys, xs]; e = float((d * d).sum(axis=1).mean())
            if best is None or e < best[0]: best = (e, dx, dy)
    return best
def fill(id, seed, grow=5, ok=None, reach=320, shift=None):
    im = np.array(Image.open(OBJ + id + '.png').convert('RGBA')); m = hole(im[..., 3], seed, grow)
    b = (0, shift[0], shift[1]) if shift else best_shift(im, m, ok=ok, reach=reach)
    if b is None: raise SystemExit(id + ': no translation fits')
    e, dx, dy = b; print(id, 'shift', dx, dy, 'err', round(e, 1))
    ys, xs = np.where(m > 0); out = im.copy()
    # a base under the hole (so the blend has something to work from), then the shifted copy cloned in
    base = cv2.inpaint(np.ascontiguousarray(im[..., :3]), m, 7, cv2.INPAINT_TELEA); out[..., :3] = base; out[ys, xs, 3] = 255
    src = np.roll(np.roll(im[..., :3], -dy, axis=0), -dx, axis=1)   # src[y, x] = im[y + dy, x + dx]
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); c = (int((x0 + x1) // 2), int((y0 + y1) // 2))
    mm = (m * 255).astype(np.uint8)
    out[..., :3] = cv2.seamlessClone(np.ascontiguousarray(src), np.ascontiguousarray(out[..., :3]), mm, c, cv2.NORMAL_CLONE)
    out[m == 0] = im[m == 0]; return out, m
def stroke(out, pts, w, col, edge=None, ew=0):
    # a painted line through pts (smoothed), with an optional darker edge under it, antialiased
    p = np.array(pts, np.float32); 
    if len(p) > 2:
        t = np.linspace(0, len(p) - 1, 60); p = np.stack([np.interp(t, np.arange(len(p)), p[:, 0]), np.interp(t, np.arange(len(p)), p[:, 1])], 1)
        k = np.ones(7) / 7; p[:, 0] = np.convolve(np.pad(p[:, 0], 3, mode='edge'), k, 'valid'); p[:, 1] = np.convolve(np.pad(p[:, 1], 3, mode='edge'), k, 'valid')
    q = (p * 8).astype(np.int32).reshape(-1, 1, 2); rgb = np.ascontiguousarray(out[..., :3])
    if edge is not None: cv2.polylines(rgb, [q], False, edge, w + 2 * ew, cv2.LINE_AA, 3)
    cv2.polylines(rgb, [q], False, col, w, cv2.LINE_AA, 3); out[..., :3] = rgb
def save(id, out): Image.fromarray(out).save(OUT + id + '.png')
def main1(which):
    for id in which:
        if id == 'pass_it_on': out, m = fill(id, (620, 340)); save(id, out)
        if id == 'bloodletting': out, m = fill(id, (121, 407)); save(id, out)
        if id == 'ring_the_bell': out, m = fill(id, (550, 657)); save(id, out)
        if id == 'glint':   # glass: even, see-through: keep the lens's own colour and transparency
            im = np.array(Image.open(OBJ + id + '.png').convert('RGBA')); m = hole(im[..., 3], (711, 378), 6); out = im.copy()
            for c in range(4): out[..., c] = cv2.inpaint(np.ascontiguousarray(im[..., c]), m, 9, cv2.INPAINT_TELEA)
            out[m == 0] = im[m == 0]; save(id, out)
        if id == 'blood_price': out, m = fill(id, (423, 506)); save(id, out)
        if id == 'twist_the_pin': out, m = fill(id, (588, 506)); save(id, out)
        if id == 'whispered_name': out, m = fill(id, (792, 585)); save(id, out)

# ---- two-material holes: the hole is split by a boundary into two regions; each is filled smoothly from its own
# material only (lines left out as sources), given the material's grain from a clean patch, then lines are redrawn
def region_fill(id, seed, inA, grainA, grainB, grow=5, win=70, line_thr=14, soft=False):
    im = np.array(Image.open(OBJ + id + '.png').convert('RGBA')); m = hole(im[..., 3], seed, grow); H, W = m.shape
    ys, xs = np.where(m > 0); y0, y1, x0, x1 = max(0, ys.min() - win), min(H, ys.max() + win), max(0, xs.min() - win), min(W, xs.max() + win)
    sub = im[y0:y1, x0:x1].copy(); sm = m[y0:y1, x0:x1]; yy, xx = np.mgrid[y0:y1, x0:x1]; A = inA(xx, yy)
    rgb = np.ascontiguousarray(sub[..., :3]); lum = rgb.astype(np.float32).mean(axis=2); med = cv2.medianBlur(rgb, 31).astype(np.float32).mean(axis=2)
    lines = (med - lum > line_thr); solid = sub[..., 3] > (60 if soft else 250); out = sub.copy()
    for reg, gr in ((A, grainA), (~A, grainB)):
        bad = (~(solid & reg & ~lines) | (sm > 0)).astype(np.uint8); bad = cv2.dilate(bad, EL(2))
        if soft:   # an even material: its colour (and transparency) carried in from its own surroundings, far to near
            wgt = (1 - bad).astype(np.float32); den = cv2.GaussianBlur(wgt, (0, 0), 18) + 1e-6
            fl = np.dstack([cv2.GaussianBlur(sub[..., c].astype(np.float32) * wgt, (0, 0), 18) / den for c in range(4)])
            hy_, hx_ = np.where((sm > 0) & reg); out[hy_, hx_, 3] = np.clip(fl[hy_, hx_, 3], 0, 255).astype(np.uint8); fl = fl[..., :3]
        else: fl = cv2.inpaint(rgb, bad, 12, cv2.INPAINT_TELEA); fl = cv2.GaussianBlur(fl, (0, 0), 2.5)
        gx0, gy0, gx1, gy1 = gr; g = im[gy0:gy1, gx0:gx1, :3].astype(np.float32); hf = g - cv2.GaussianBlur(g, (0, 0), 2.5)
        hy_, hx_ = np.where((sm > 0) & reg); t = hf[(hy_ + y0 - gy0) % hf.shape[0], (hx_ + x0 - gx0) % hf.shape[1]]
        out[hy_, hx_, :3] = np.clip(fl[hy_, hx_].astype(np.float32) + t, 0, 255).astype(np.uint8)
        if not soft: out[hy_, hx_, 3] = 255
    res = im.copy(); res[y0:y1, x0:x1] = out; return res, m
def hatch(out, m, inB, lines, col, w=4, op=0.85):
    # hatch lines (each a pair of points) drawn only inside the hole and inside region B
    H, W = m.shape; lay = np.zeros((H, W), np.uint8)
    for a, b in lines: cv2.line(lay, (int(a[0] * 8), int(a[1] * 8)), (int(b[0] * 8), int(b[1] * 8)), 255, w, cv2.LINE_AA, 3)
    yy, xx = np.mgrid[0:H, 0:W]; al = (lay.astype(np.float32) / 255) * op * ((m > 0) & inB(xx, yy)); al = cv2.GaussianBlur(al, (0, 0), 0.6)
    for c in range(3): out[..., c] = (out[..., c] * (1 - al) + col[c] * al).astype(np.uint8)
def do(id):
    if id == 'pass_it_on':
        xb = lambda y: 650.5 + (y - 215) * 0.012
        out, m = region_fill(id, (620, 340), lambda x, y: x < xb(y), (585, 405, 645, 438), (660, 215, 700, 225)); inB = lambda x, y: x >= xb(y)
        hatch(out, m, inB, [((640, y0 + 0.70 * (640 - 700)), (760, y0 + 0.70 * (760 - 700))) for y0 in (223, 250, 276, 303, 330, 356, 382, 410)], (38, 30, 30), 4, 0.8)
    elif id == 'ring_the_bell':
        xb = lambda y: 565 + (y - 520) * 0.1
        out, m = region_fill(id, (550, 657), lambda x, y: x < xb(y), (500, 730, 560, 800), (500, 730, 560, 800)); inB = lambda x, y: x >= xb(y) + 1
        hatch(out, m, inB, [((xi + 0.66 * (500 - 545), 500), (xi + 0.66 * (800 - 545), 800)) for xi in (552, 580, 608, 635, 664)], (28, 22, 22), 5, 0.75)
        # the clapper's ball taken out of the mouth (the card draws its own clapper, swung against the lip): the dark of
        # the mouth carried across it, and the part of it that hung below the lip cut away along the lip's own outline
        H, W = out.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; ball = (xx - 500) ** 2 + (yy - 1108) ** 2 < 72 ** 2
        a = out[..., 3] > 128; cols = [x for x in list(range(380, 432)) + list(range(570, 622))]; bot = [np.where(a[:, x])[0].max() for x in cols]
        co = np.polyfit(cols, bot, 2); lip = np.polyval(co, xx)
        ys, xs = np.where(ball); src = out[np.clip(ys - 22, 0, H - 1), xs - 170]; out[ys, xs] = src
        cut = ball & (yy > lip); out[cut] = 0; edge = ball & (yy > lip - 7) & (yy <= lip); out[edge, :3] = (28, 21, 13); out[edge, 3] = 255
    elif id == 'blood_price':   # glass above the label's edge, paper below it: both even, so each takes its own median colour
        im = np.array(Image.open(OBJ + id + '.png').convert('RGBA')); m = hole(im[..., 3], (423, 506), 6); out = im.copy(); H, W = m.shape
        ye = lambda x: 472.7 + (x - 353) * 0.1673; yy, xx = np.mgrid[0:H, 0:W]; A = yy < ye(xx)
        ring = (cv2.dilate(m, EL(26)) > 0) & (cv2.dilate(m, EL(8)) == 0); lum = im[..., :3].astype(np.float32).mean(axis=2)
        gl = ring & A & (yy < ye(xx) - 8) & (im[..., 3] > 60) & (im[..., 3] < 250); pa = ring & ~A & (yy > ye(xx) + 8) & (lum > 170)
        for reg, src, gr in ((A, gl, (180, 240, 260, 320)), (~A, pa, (430, 600, 530, 690))):
            col = np.median(im[src], axis=0); gx0, gy0, gx1, gy1 = gr; g = im[gy0:gy1, gx0:gx1, :3].astype(np.float32); hf = g - cv2.GaussianBlur(g, (0, 0), 2.5)
            hy_, hx_ = np.where((m > 0) & reg); t = hf[(hy_ - gy0) % hf.shape[0], (hx_ - gx0) % hf.shape[1]]
            out[hy_, hx_, :3] = np.clip(col[:3] + t, 0, 255).astype(np.uint8); out[hy_, hx_, 3] = int(col[3]); print('jar', col)
        stroke(out, [(326, 468.2), (520, 500.6)], 4, (24, 18, 14))   # the label's edge across the hole
        stroke(out, [(346, 544), (362, 548.5), (400, 558), (440, 566), (452, 566)], 3, (30, 22, 18))   # the pen stroke
    else: return False
    save(id, out); return True
if __name__ == '__main__':
    ids = sys.argv[1:] or ['pass_it_on', 'bloodletting', 'ring_the_bell', 'glint', 'blood_price', 'twist_the_pin', 'whispered_name']
    for id in ids:
        if not do(id): main1([id])
