#!/usr/bin/env python3
"""The light that stands where the fighters stand, measured in the room itself (2026-12-23): data/rooms/<room>_stage.json.

    python3 tools/art/stage_light.py <room> ...            # the rooms named (about 10 s each; --all for every room that is built in space)
    python3 tools/art/stage_light.py --sheet out.png <room> ...   # and a sheet of what was measured

The fight rooms are real scenes (art/party/scenes/room3/<room>.cpp) with real lamps, sun and shadows. room3/stage_light.h walks the same scene and
says, for a coarse grid over the plane the figures stand on, what light arrives from each side, what the place sees all round it, how lit the air
before it is, and what the floor about the feet is like. Here that is put through the pen's own tones (ink.py tone(): the room's `look`), so a grey
coat takes exactly the value a grey wall would have in the same place. scripts/room_light.gd reads the file; shaders/rig_lit, unit_lit, stage_floor.

In the file (`tex`: a little picture, base64 PNG, 16 bit, value = max * (v / 65535) ^ 2, signed tiles about .5): tiles of 48 x 16, one under the other
  0 right  1 left  2 above  3 below  4 front   how much of its own colour a surface shows that faces that way (the pen's K)
  5 behind  the same for what faces away from us: the rim     6 lean  where that light leans to: r right-left, g below-above; b sun on the plane
  7 air     the lit air before the figure (premultiplied colour), a how thick it is
`floor` 74 x 26 tiles over y 385..632 of the painting (below 480: where the larger stage shows the floor drawn on, rooms_low.py): 0, 1, 2 what the floor keeps when the first, second, third light is taken away (0..1), wetness in the first's a; 3 its colour
`front`  the ground that stands before the shoes (8 bit alpha, from 8 units above the feet line to 4 below)
"""
import base64, glob, io, json, os, re, subprocess as s, sys, tempfile
import numpy as np, cv2

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")) + "/"; SC = R + "art/party/scenes/"
sys.argv, _a = [sys.argv[0], "x", "x", "1", "0", "/dev/null"], sys.argv
# how deep shoes stand in the ground, units of the painting (1.6 of them are 1.5 cm there): snow, mud, shingle, else flags and boards
SINK = [(r"rime_(?!hall)|silence_(?!shrine)|barrow_mound|fleet_ice", 3.2), (r"mire_|brine_|garden_(walk|grove)", 2.4), (r"coast_(cove|cliffs)|hive_road|pyre_stake", 1.6)]
PLACES = (371, 500, 670, 850, 993, 1132)   # where three heroes and three foes stand, painting units
BEAM = 2.6   # how much of a shaft just behind the figures falls on them
TINT = .8   # how much of the walls' strength of colour their light carries (1: as painted; light that went from wall to wall twice carries more)
LOOK = {}
_src = open(SC + "room3/ink.py").read(); exec(re.search(r"^LOOK = dict\(.*?^\s+glow=.*?\)\s*(#[^\n]*)?$", _src, re.S | re.M)[0], LOOK); LOOK = LOOK["LOOK"]
sys.argv = _a
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float64) / 255
lum = lambda c: c @ np.array([.30, .55, .15])


def look(room):
    f = json.dumps(SC + f"bg_{room}.js"); js = "const m=require('module'),o=m._load;m._load=function(r,...a){return r.includes('room_kit3')?{room:q=>console.log(JSON.stringify(q.look||{})),P:()=>[0,0],K:()=>1}:o.call(this,r,...a)};require(" + f + ")"
    return dict(LOOK, **json.loads(s.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1]))


def measure(room, T):
    b = os.path.join(T, room); s.run(["g++", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-w", "-DGCELL=.12f", "-o", b + ".bin", SC + f"room3/{room}.cpp"], check=True); s.run([b + ".bin", b, "1", "l"], check=True, stdout=s.DEVNULL)
    B = open(b + ".stage", "rb").read(); hd = np.frombuffer(B, "<i4", 16); o = 64; hf = np.frombuffer(B, "<f4", 16, o); o += 64
    def take(*sh):
        nonlocal o; n = int(np.prod(sh)); a = np.frombuffer(B, "<f4", n, o).reshape(sh).astype(np.float64); o += 4 * n; return a
    _, nx, ny, gx, gy, nd, fx, fy, rw, rh, nl, wid, nf, *_ = [int(v) for v in hd]
    d = dict(hf=hf.astype(float), wid=wid, lamps=take(nl, 9), plane=take(ny, nx, nf), dirs=None); d["dirs"] = take(nd, 3); d["gather"] = take(gy, gx, nd, 17); d["floor"] = take(fy, fx, 10 + nl); d["front"] = take(rh, rw, 3); d["reach"] = take(nx, nl + 1); assert o == len(B)
    os.remove(b + ".stage"); os.remove(b + ".bin"); return d


def lit_to_k(L, lit, col, amb):
    """the pen's tone(): how much of its own colour a surface shows. lit: light on it; col: that light's colour; amb: the dark's share"""
    return amb + col * (np.clip(lit, 0, 1.25) ** L["gamma"] * 1.55)[..., None]


FACES = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, -1], [0, 0, 1]], float); FILL = np.array([-.5, .62, -.6]) / np.linalg.norm([-.5, .62, -.6])


def bake(room, d):
    L = look(room); g = L["gamma"]; hf = d["hf"]; sun, fill, amb = rgb(L["sun"]), rgb(L["fill"]), rgb(L["amb"]) * L["ambk"]; S = hf[8:11]; P = d["plane"]; ny, nx = P.shape[:2]
    # what each ray sees, in the pen's colours
    G = d["gather"]; odd = ~np.isfinite(G).all(-1)   # a painted sky is made for the look ahead: asked exactly sideways some divide by nothing. Such a ray sees what the others see of it
    if odd.any(): sky_ = ~odd & (G[..., 0] == 2); G = G.copy(); G[odd] = G[sky_].mean(0) if sky_.any() else 0; G[odd, 0] = 2 if sky_.any() else 0
    al, sn, I, C, ao, em, ff, gv, t = G[..., 1:4], G[..., 4], G[..., 5], G[..., 6:9], G[..., 9], G[..., 10], G[..., 11], G[..., 12:15], G[..., 15]
    a, b, c = L["sunk"] * sn, L["lampk"] * I, L["fillk"] * ff * (.35 + .65 * ao); w = a + b + c + 1e-6; col = (a[..., None] * sun + b[..., None] * C + c[..., None] * fill) / w[..., None]
    K = lit_to_k(L, w * (.45 + .55 * ao), col, amb * (.35 + .65 * ao[..., None])); see = np.where(em[..., None] > 0, al * (1 + em[..., None]), al * K) + np.clip(gv, 0, 2) * L["glow"] * .9
    D = d["dirs"]; miss = G[..., 0] == 0; up = D[:, 1] > .6; hit = G[..., 0]; outdoor = float((hit[..., up] != 1).mean()) > .5
    toward = D[:, 2] < -.15   # behind the viewer nothing is built: a closed room goes on as it is seen to the sides; under an open sky the sky does
    base = see[hit == 1].mean(0) if (hit == 1).any() else amb * .4
    see = np.where(miss[..., None], base * .8, see)
    if not outdoor: see = np.where(((hit == 2) & toward)[..., None], base * .8, see)
    # through a hole in a wall the sky is as bright as it is painted; its light is counted at its worth
    see = np.minimum(see, 1.6); gm = see.mean(-1, keepdims=True); see = np.clip(gm + (see - gm) * L["sat"], 0, None)   # the picture's own strength of colour
    # what glows by itself (cells of poison, fungus, molten iron; not ice, which only passes the day on) and has no lamp of its own beside it: the picture clips such a thing at its paint,
    # its light is worth more. Counted apart, and on top of what the pen gives a wall
    Zp = hf[0]; gy_, gx_ = G.shape[:2]; px = ((np.arange(gx_) + .5) * 1480 / gx_ - 740) * Zp / 652; py = np.maximum(1.2 - (hf[1] + (np.arange(gy_) + .5) * (hf[2] - hf[1]) / gy_ - 300) * Zp / 652, .1)
    at = np.stack([px[None, :, None] + D[None, None, :, 0] * t, py[:, None, None] + D[None, None, :, 1] * t, Zp + D[None, None, :, 2] * t], -1); lone = np.ones(t.shape, bool)
    for lm in d["lamps"]: lone &= np.linalg.norm(at - lm[:3], axis=-1) > 1.6
    burn = (em > .02) & lone & (hit == 1); shaft_ = (rgb(L["shaft"]) if L.get("shaft") else sun) * (G[..., 16] * L["shaftk"])[..., None]
    # The light each thing sends back, in the measure of light itself and not of paint: the pen lifts the dark and presses the bright (gamma), so sunlit snow beside a
    # black wall is painted four times as bright and is forty times as bright. A thing's paint taken back through the pen's curve is its true strength
    back_ = lambda v: (np.clip(v, 0, None) / 1.55) ** (1 / g); LIN = back_(np.where(burn[..., None], np.minimum(see * 2.2, 2.6), see) + shaft_)
    Wt = np.clip(D @ FACES.T, 0, None); Wt = Wt / Wt.sum(0); E = np.einsum("yxdc,df->yxfc", see, Wt)     # gy gx 6 3: what each side of the cube sees
    up_ = lambda A: cv2.resize(A.reshape(A.shape[0], A.shape[1], -1).astype(np.float32), (nx, ny), interpolation=cv2.INTER_CUBIC).reshape(ny, nx, *A.shape[2:]).astype(float)
    Eb = np.clip(up_(np.einsum("yxdc,df->yxfc", LIN, Wt)), 0, None); E = np.clip(up_(E), .002, None); mean = E[:, :, [0, 1, 2, 3, 4]].mean((0, 1, 2))
    # What the room sends back (Cole, 2026-12-23: the rooms' tints cast off their walls onto the figures): every side of the figure is lit by what stands
    # on that side, in its colour. How bright that is on the whole is the painter's to say: a white card stood on the stage inside the room's own scene
    # and drawn with its own pen (tests: card.py) is the measure, so the sum is brought to the pen's `amb`; from which side and in what colour is measured
    hue = lambda C, k: (lambda h: h / lum(h)[..., None])(np.maximum(C / np.maximum(lum(C), 1e-4)[..., None], .05) ** k)
    tint = hue(E, TINT); al_ = .86 * lum(amb); A = al_ * (np.clip(lum(E) / lum(mean), .2, 4) ** .75)[..., None] * tint
    # a drawn shaft that falls just behind the plane (P 25): whoever stands before it stands in it, to the eye; it goes on down to the floor
    if P[..., 25].max() > .02:
        P = P.copy(); b_ = P[..., 25].copy()
        for y_ in range(1, ny): b_[y_] = np.maximum(b_[y_], b_[y_ - 1] * .98)
        P[..., 0] = np.maximum(P[..., 0], np.clip(b_ * BEAM, 0, 1))
    P[..., :20] = np.stack([cv2.GaussianBlur(P[..., i].astype(np.float32), (0, 0), .6) for i in range(20)], -1); lamp = P[..., 1:19].reshape(ny, nx, 6, 3) * L["lampk"]; sv = P[..., 0]; Kf = np.zeros((ny, nx, 6, 3))
    # the pen's grey `fill` and the painters' lamps without shadows on our side of the stage stand for that same light: they keep their strength and take its colour
    # How much bounce in all: 1.4 times what one look gives (light goes from wall to wall more than once), but never so much that what faces us stands out from the
    # painted things that face us in the same place: over bright snow the painter keeps them dark, and a card stood there and drawn by the pen is the judge
    w4 = L["sunk"] * sv * max(0., FACES[4] @ S) + lamp[:, :, 4].max(-1); c4 = L["fillk"] * (FACES[4] @ FILL); kb = float(min(1.4, (.3 * c4 + .2 * (w4.mean() + c4) + .02) / max(Eb[ny // 3:, :, 4].max(-1).mean(), 1e-4)))
    for f in range(6):
        a = L["sunk"] * sv * max(0., FACES[f] @ S); lc = lamp[:, :, f]; b = lc.max(-1); c = L["fillk"] * max(0, FACES[f] @ FILL) * (1 if f == 4 else .6); c *= .6; B_ = kb * Eb[:, :, f]; w = a + b + c + B_.max(-1) + 1e-6   # the pen's even fill stood for all of the bounce
        fc = lum(fill) * tint[:, :, f]; lt = (.5 * lc + .5 * lum(lc)[..., None] * tint[:, :, f]) if f == 4 else lc
        col = (a[..., None] * sun + lt + c * fc + B_) / w[..., None]; Kf[:, :, f] = lit_to_k(L, w, col, A[:, :, f])
    Kf[:, :, 5] += np.maximum(E[:, :, 5] * hue(E[:, :, 5], .3) * lum(E[:, :, 5])[..., None] / np.maximum(lum(E[:, :, 5] * hue(E[:, :, 5], .3)), 1e-4)[..., None] - A[:, :, 5], 0)   # from behind: all that stands there, sky and all, at its worth
    # against a bright opening the eye closes, as in a photograph: by how bright the ground behind each place LOOKS, not by the light that comes from there
    cb = np.clip(D[:, 2] - .55, 0, None); look_ = up_(np.einsum("yxdc,d->yxc", np.minimum(see, 1.), cb / cb.sum())); glare = np.clip(lum(np.clip(look_, 0, None)) / np.maximum(.5 * lum(Kf[:, :, 4]), .05), 1, 4) ** -.32; Kf[:, :, 4] *= glare[..., None]
    # and by the whole picture: figures of a middling coat (.38) should not stand out of a dusk as if a lamp were held to them. What is seen round
    # the stage, as far as it is not sky, sets the measure; a dark room keeps some of the difference, so that they are still read at a glance
    around = float(np.mean(np.sort(lum(np.clip(see[hit == 1], 0, 1)).ravel())[: int((hit == 1).sum() * .97)])); cx = slice(int(nx * .16), int(nx * .84)); mine = float(lum(Kf[ny // 3:, cx, 4]).mean()) * .38
    expo = float(np.clip((1.25 * around / mine) ** .7, .85, 1)); Kf[:, :, :5] *= expo
    # the eye grows used to a dark or a bright room as a whole; between one place in it and another the light stays as different as it is (Cole, 2026-12-23: right by
    # where they stand and where the light is, not evened out)
    F0 = float(np.exp(np.log(np.maximum(lum(Kf[ny // 3:, cx, 4]), .05)).mean())); Kf[:, :, :5] *= .84 * F0 ** -.40
    # the brightest side ends where the pen's own paint ends (the white card: about 1.1), however strong the lamp
    m = np.maximum(Kf[:, :, :5].max(-1, keepdims=True), 1e-4); Kf[:, :, :5] *= np.where(m > .7, .7 + .55 * (1 - np.exp(-(m - .7) / .55)), m) / m
    # the pen draws every picture darker toward its left and right ends (ink.py `vig`): whoever stands there is in the same picture
    vig = (1 - L["vig"] * (np.abs((np.arange(nx) + .5) / nx - .5) * 2) ** 2.6)[None, :, None]; Kf *= vig[:, :, None]
    # and the judge of how bright a figure is: a white card on the stage, drawn by the room's own pen (stage_card.py), place by place. What was measured above says from
    # which side the light comes and in what colour; the card says how much of it the painting shows. A dark room stays as dark as it is painted
    kc = np.ones(nx); cf = SC + f"room3/card/{room}.json"
    if os.path.exists(cf):
        cj = json.load(open(cf)); cy = slice(int((290 - hf[1]) / (hf[2] - hf[1]) * ny), int((330 - hf[1]) / (hf[2] - hf[1]) * ny) + 1); fr_ = lum(Kf[cy, :, 4]).mean(0); uX_ = (np.arange(nx) + .5) * 1480 / nx
        pt = [(u_, np.log(lum(np.array(c_)) / np.interp(u_, uX_, fr_))) for u_, c_ in zip(cj["u"], cj["card"]) if c_]
        if pt: kc = np.exp(np.clip(np.interp(uX_, *np.array(pt).T), -.9, .25)); kc = cv2.blur(kc.astype(np.float32)[None], (5, 1), borderType=cv2.BORDER_REPLICATE)[0].astype(float); Kf[:, :, :5] *= kc[None, :, None, None]
    r, l, u, dn, fr, back = [Kf[:, :, f] for f in range(6)]
    # what lies straight behind the figure at each place: its glare wraps round the edge
    lean = np.stack([lum(Kf[:, :, 0] - Kf[:, :, 1]), lum(Kf[:, :, 3] - Kf[:, :, 2])], -1); cone = np.clip((D[:, 2] - .3), 0, None) * 1.0
    dirx = np.einsum("yxdc,d->yxc", see, cone * D[:, 0]); diry = np.einsum("yxdc,d->yxc", see, cone * -D[:, 1]); tot = np.einsum("yxdc,d->yxc", see, cone); q = up_(np.stack([lum(dirx) / np.maximum(lum(tot), 1e-3), lum(diry) / np.maximum(lum(tot), 1e-3)], -1))
    sb = L["sunk"] * sv * max(0., S[2]); lb = lum(lamp[:, :, 5]); ld = np.zeros((ny, nx, 2)); uX = (np.arange(nx) + .5) * 1480 / nx; vY = hf[1] + (np.arange(ny) + .5) * (hf[2] - hf[1]) / ny; Z = hf[0]; X_, Y_ = np.meshgrid((uX - 740) * Z / 652, 1.2 - (vY - 300) * Z / 652)
    for lm in d["lamps"]:
        v = np.stack([lm[0] - X_, lm[1] - Y_, lm[2] - Z + 0 * X_], -1); rr = np.linalg.norm(v, axis=-1); wt = np.where(rr < lm[7], lm[6] * np.clip(1 - (rr / lm[7]) ** 2, 0, 1) ** 2 / (1 + (rr / lm[7] * 3) ** 2), 0) * np.clip(v[..., 2] / rr, 0, 1); ld += (np.stack([v[..., 0], -v[..., 1]], -1) / rr[..., None]) * wt[..., None] * L["lampk"]
    ld = ld / np.maximum(lb, 1e-3)[..., None]; w0 = .35 * lum(E[:, :, 5]); q = (q * w0[..., None] + np.clip(ld, -1, 1) * lb[..., None] + np.array([S[0], -S[1]]) * sb[..., None]) / (w0 + lb + sb + 1e-6)[..., None]
    # the air before them: sunlit dust where the sun crosses it, the room's own steam, and a breath of the distance's colour
    sh = rgb(L["shaft"]) if L.get("shaft") else sun; sb_ = np.clip(P[..., 19] - np.percentile(P[..., 19], 25), 0, 1); beam = np.clip(sb_ * min(1., L["sunk"] / 1.5) * (.1 if outdoor else .3) + P[..., 24] * L["shaftk"] * .42, 0, .6); beam = cv2.GaussianBlur(beam.astype(np.float32), (0, 0), .8).astype(float)
    kk = P[..., 23]; vol = np.where(kk[..., None] > 1e-4, P[..., 20:23] / np.maximum(kk, 1e-4)[..., None], 0); va = np.clip(1 - np.exp(-kk * 1.6), 0, .45)
    low = np.clip((Y_ + .1) / 1.9, 0, 1); haze = .04 * L["airk"] / .5 * np.clip(14 / L["airz"][0], .3, 1) * (1.25 - .75 * low); airc = .5 * rgb(L["air"]) + .5 * np.clip(E[:, :, 5] * .8 + E[:, :, 4] * .2, 0, 1); ba = beam
    aa = 1 - (1 - haze) * (1 - va) * (1 - ba); air = airc * haze[..., None] + vol * va[..., None] + sh * ba[..., None]
    aa, air = [cv2.GaussianBlur(v.astype(np.float32), (0, 0), 1.6).astype(float) for v in (aa, air)]   # nothing before a figure has an edge
    cap = np.minimum(1, .10 / np.maximum(aa, 1e-3)); aa = aa * cap; air = air * cap[..., None] * vig   # however thick the smoke, whom you fight is seen
    # floor
    Fd = d["floor"]; fal, wet, fs, fao, ffil, fz, fem = Fd[..., :3], Fd[..., 3], Fd[..., 4], Fd[..., 5], Fd[..., 6], Fd[..., 7], Fd[..., 8]; FL_ = Fd[..., 10:]
    lc = d["lamps"][:, 3:6]
    def floork(off):
        a = L["sunk"] * fs * (0 if off == "sun" else 1); li = FL_ * L["lampk"]
        if isinstance(off, int): li = li.copy(); li[..., off] = 0
        b = li.sum(-1); c = L["fillk"] * ffil * (.35 + .65 * fao); w = a + b + c + 1e-6; col = (a[..., None] * sun + li @ lc + c[..., None] * fill) / w[..., None]; return lit_to_k(L, w * (.45 + .55 * fao), col, amb * (.35 + .65 * fao[..., None]))
    K0 = floork(None); row = (hf[3] + (np.arange(Fd.shape[0]) + .5) * (hf[4] - hf[3]) / Fd.shape[0]); mid = (row > 410) & (row < 450); xs = (np.arange(Fd.shape[1]) + .5) * 1480 / Fd.shape[1]; stage = (xs > 230) & (xs < 1250)
    cand = [("sun", L["sunk"] * fs)] + [(i, FL_[..., i] * L["lampk"]) for i in range(FL_.shape[-1])]
    score = []
    for c, q_ in cand:
        k = np.clip(floork(c) / np.maximum(K0, 1e-3), 0, 1); q_ = (1 - lum(k))[mid][:, stage]; score.append((float(.5 * q_.mean() + .5 * np.percentile(q_, 95)) * (1 if c == "sun" or d["lamps"][c][8] else .45), c, k))   # a lamp the painter gave no shadows is a wide pale light: it casts only a soft one
    score.sort(key=lambda v: -v[0]); casters = []; keep = []
    for w, c, k in score[:3]:
        if w < .04: continue
        if c == "sun": casters.append(dict(kind="sun", dir=[round(float(v), 4) for v in S], w=round(w, 3)))
        else: lm = d["lamps"][c]; casters.append(dict(kind="lamp", pos=[round(float(v), 3) for v in lm[:3]], w=round(w, 3), soft=round(.12 if lm[8] else .3, 2)))
        keep.append(k)
    one = np.ones(K0.shape); keep += [one] * (3 - len(keep)); fr_, fx_ = Fd.shape[:2]
    floor = np.concatenate([np.concatenate([keep[0], wet[..., None]], -1), np.concatenate([keep[1], np.clip(fal * K0, 0, 1) @ np.array([[.3], [.55], [.15]])], -1), np.concatenate([keep[2], one[..., :1]], -1), np.concatenate([np.clip(fal * K0, 0, 1), (Fd[..., 9:10] > .3).astype(float)], -1)], 0)
    # the ground before the shoes. The figures all stand on one line, the ground does not: column by column it is moved so that its own middle height
    # lies on that line, and what is left is its roughness (a pebble, a tuft, the lip of a drift), which stands before the shoes by as much as they sink in it
    Fr = d["front"]; zf = hf[0]; rh, rw = Fr.shape[:2]; near = Fr[..., 0]; rs = hf[7]
    a = np.clip((zf - .02 - near) / .06, 0, 1) * (near < 90); solid = np.cumsum(a[::-1] > .5, 0)[::-1] == np.arange(rh, 0, -1)[:, None]; top = np.where(solid.any(0), solid.argmax(0), rh - 1).astype(np.float32)
    jump = np.abs(np.gradient(top)) > 5; mid_ = cv2.blur(cv2.medianBlur(np.clip(top, 0, 254).astype(np.uint8)[None], 5).astype(np.float32), (int(26 * rs) | 1, 1))[0]; bump = np.clip(top - mid_, -3 * rs, 3 * rs); jw = cv2.blur(cv2.dilate(jump.astype(np.float32)[None], np.ones((1, int(22 * rs) | 1))), (int(16 * rs) | 1, 1))[0]; bump *= 1 - jw
    # snow lies where the floor is white: there they sink, and its lip is uneven; on the bare ice between they stand on top
    fh = int(12 * rs); sink = next((v for k, v in SINK if re.match(k, room)), .6); sx = np.full(rw, float(sink))
    if sink > 3: white = np.clip((lum(fal[(row > 412) & (row < 440)].mean(0)) - .42) / .2, 0, 1); sx = .5 + (sink - .5) * np.interp((np.arange(rw) + .5) / rs, xs, white)
    if sink > 1: rn = np.random.default_rng(7); nz = lambda c: np.interp(np.arange(rw) / (c * rs), np.arange(int(rw / (c * rs)) + 3), rn.random(int(rw / (c * rs)) + 3) - .5); bump = bump + (nz(5) * 1.1 + nz(14) * 1.3 + nz(2) * .5) * rs * np.clip(sx / 3, 0, 1)
    yy = (np.arange(fh)[:, None] + .5) / rs - 8   # 8 above the feet line to 4 below
    blades = np.zeros((fh, rw), np.float32); src = np.round(np.arange(fh)[:, None] - 8 * rs + mid_[None]).astype(int); ok = (src >= 0) & (src < rh); blades[ok] = a[np.clip(src, 0, rh - 1), np.arange(rw)[None].repeat(fh, 0)][ok]; blades[:, (np.abs(top - mid_) > 5 * rs) | (jw > .05)] = 0
    a = np.maximum(np.clip((yy - (bump[None] / rs - sx[None])) * 1.6 + .5, 0, 1), np.clip(blades, 0, 1) * (yy > -8 + 1) * (yy < -sx[None])); a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), .5); a[0] = 0
    # the room's black, white and strength of colour, as the pen leaves them
    seen = np.clip(see[hit == 1], 0, 1); ls = lum(seen); black = rgb(L["ink"]) * .6 + .04 * seen[ls <= np.percentile(ls, 8)].mean(0) + rgb(L["shadow"]) * .05; sat = float(np.mean((seen.max(-1) - seen.min(-1)) / np.maximum(seen.max(-1), .02)))
    # `fall`: snow or rain that comes down over the whole stage, near the eye too (a narrow box is only a drip in a corner)
    out = dict(room=room, made_by="tools/art/stage_light.py", z=round(float(zf), 3), y=[float(hf[1]), float(hf[2])], fy=[float(hf[3]), float(hf[4])], ry=[-8., round(fh / rs - 8, 3)], grid=[nx, ny], fgrid=[fx_, fr_], fall=[{k: v for k, v in q.items() if k in ("n", "fall", "col", "a", "w", "up")} for q in L.get("streaks") or [] if "box" in q and q["box"][4] <= 6.5 and q["box"][1] - q["box"][0] > 10], gamma=g, expo=round(expo, 3), ink=[round(float(v), 4) for v in black], paint_ink=[round(float(v), 4) for v in rgb(L["ink"])], sink=sink, sat=round(sat, 3), outdoor=outdoor, casters=casters, wet=round(float(wet[mid][:, stage].mean()), 3), water=round(float(Fd[..., 9][mid][:, stage].mean()), 3))
    out["src"] = dict(sun=[round(float(v), 3) for v in S], sunk=L["sunk"], sunc=[round(float(v), 3) for v in sun], suna=round(float(np.clip(P[..., 0], 0, 1).max(0).mean()), 3), lampk=L["lampk"], lamps=[[round(float(v), 2) for v in q[:6]] + [int(q[8])] for q in d["lamps"]], at=[[u, *[round(float(v), 3) for v in d["reach"][int(u / 1480 * nx)]]] for u in PLACES])
    A4 = lambda c, al_=None: np.concatenate([c, np.ones(c.shape[:2] + (1,)) if al_ is None else al_[..., None]], -1)
    tiles = [A4(r), A4(l), A4(u), A4(dn), A4(fr), A4(back), A4(np.stack([q[..., 0], q[..., 1], sv], -1)), A4(air, aa)]
    assert all(np.isfinite(t_).all() for t_ in tiles) and np.isfinite(floor).all(), "broken numbers"
    out["tex"] = pack(np.concatenate(tiles, 0)); out["floor"] = pack(floor); out["front"] = base64.b64encode(cv2.imencode(".png", (a * 255 + .5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])[1]).decode()
    return out, dict(kb=kb, Eb=Eb, around=around, card=kc, K=Kf, air=air, aa=aa, back=back, lean=q, front=a, floor=floor, A=A, sv=sv)


def pack(a):
    """signed floats as half floats, deflated: read straight into an RGBAH picture"""
    import zlib; h = a.astype("<f2"); return dict(w=a.shape[1], h=a.shape[0], z=base64.b64encode(zlib.compress(h.tobytes(), 9)).decode(), n=h.nbytes)


def sheet(rows, path):
    ims = []
    for room, x in rows:
        K = x["K"]; t = [np.clip(K[:, :, f] / 1.6, 0, 1) for f in (1, 4, 0, 2, 3, 5)] + [np.clip(x["air"], 0, 1), np.repeat(np.clip(x["sv"], 0, 1)[..., None], 3, -1)]
        t = [cv2.resize(np.float32(v), (384, 108), interpolation=cv2.INTER_NEAREST) for v in t]; im = (np.concatenate([np.concatenate(t[:4], 1), np.concatenate(t[4:], 1)], 0) * 255).astype(np.uint8).copy(); cv2.putText(im, room + "   left | front | right | up  //  down | behind | air | sun", (6, 14), 0, .45, (255, 0, 255), 1); ims.append(im / 255.)
        f = cv2.resize(np.float32(x["front"]), (1536, 60)); ims.append(np.repeat(f[..., None], 3, -1)); ims.append(cv2.resize(np.float32(np.clip(x["floor"][..., :3], 0, 1)), (1536, 120), interpolation=cv2.INTER_NEAREST))
    cv2.imwrite(path, (np.concatenate(ims, 0)[..., ::-1] * 255).astype(np.uint8))


def sources(path, rooms):
    """the proof sheet, from the files and pictures as they are: every room with its lamps (rings; hollow: a lamp without shadows) and its sun (an arrow), a line from each to the places
    it reaches, as thick as it is strong there, and at each place a grey ball lit by what was measured. Prints where the brighter side of the ball is not the side the lamps are on."""
    import zlib
    rooms = rooms or sorted(os.path.basename(f)[:-11] for f in glob.glob(R + "data/rooms/*_stage.json")); T = []; X, Y = np.meshgrid(np.linspace(-1.15, 1.15, 76), np.linspace(-1.15, 1.15, 76)); rr = np.hypot(X, Y)
    for room in rooms:
        d = json.load(open(R + f"data/rooms/{room}_stage.json")); t = d["tex"]; k = np.frombuffer(zlib.decompress(base64.b64decode(t["z"])), "<f2").reshape(8, 16, 48, 4).astype(float)[..., :3]
        im = cv2.imread(R + f"assets/art/rooms/{room}_far.webp"); im = cv2.resize(im, (1480, 480), interpolation=cv2.INTER_AREA).astype(float); md = cv2.imread(R + f"assets/art/rooms/{room}_mid.webp", -1)
        if md is not None and md.shape[-1] == 4: md = cv2.resize(md, (1480, 480), interpolation=cv2.INTER_AREA).astype(float); im = im * (1 - md[..., 3:] / 255) + md[..., :3] * md[..., 3:] / 255
        im = (im * .8).astype(np.uint8).copy(); q = d["src"]; pt = lambda l: (int(np.clip(740 + l[0] * 652 / max(l[2], .8), 8, 1472)), int(np.clip(300 - (l[1] - 1.2) * 652 / max(l[2], .8), 8, 472)))
        for row in q["at"]:
            u, sun, lam = row[0], row[1], row[2:]; c = int(u / 1480 * 48); px = 0.; tot = 0.
            for l, v in zip(q["lamps"], lam):
                v = v * q["lampk"]; e = np.array(l[:3]) - [(u - 740) * 6.3 / 652, 1.2, 6.3]; n = e / np.linalg.norm(e); px += v * n[0]; tot += v; w = int(round(min(v, 1.6) * 5))
                if w: cv2.line(im, (u, 300), pt(l), tuple(int(255 * min(1, z)) for z in l[5:2:-1]), w, cv2.LINE_AA)
            if sun > .04: a = np.array(q["sun"]); v = sun * q["sunk"]; px += v * a[0]; tot += v; e = (int(u + 110 * a[0]), int(300 - 110 * a[1])); cv2.arrowedLine(im, e, (u, 300), (200, 255, 255), int(round(min(v, 2) * 4)) + 1, cv2.LINE_AA)
            m = k[:6, 6:12, c].mean(1); g = np.stack([X, Y]) * np.clip(1 / np.maximum(rr, 1e-3), 0, 1) ** 0; w = np.abs(g) ** 1.15; w = w * np.minimum(1, .82 / np.maximum(w.sum(0), 1e-3)); K = m[4] * (1 - w.sum(0))[..., None] + np.where((X > 0)[..., None], m[0], m[1]) * w[0][..., None] + np.where((Y > 0)[..., None], m[3], m[2]) * w[1][..., None]; K = np.where((rr > .93)[..., None], np.minimum(m[5], 1.4) * 1.2, K)
            y0, x0 = 330, u - 38; al = np.clip((1.0 - rr) * 20, 0, 1)[..., None]; im[y0:y0 + 76, x0:x0 + 76] = np.clip(im[y0:y0 + 76, x0:x0 + 76] * (1 - al) + 255 * np.clip(.55 * K * 1.32, 0, 1)[..., ::-1] * al, 0, 255).astype(np.uint8); side = float(lum(m[0]) - lum(m[1]))
            if abs(px) > .15 and side * px < 0 and abs(side) > .04: print(f"{room}: at {u} the lamps are on the {'right' if px > 0 else 'left'} ({px:+.2f} of {tot:.2f}), the figure is brighter on the other side ({side:+.2f})"); cv2.circle(im, (u, 368), 46, (0, 0, 255), 3, cv2.LINE_AA)
        for l in q["lamps"]: cv2.circle(im, pt(l), 9, (255, 0, 255), -1 if l[6] else 2, cv2.LINE_AA)
        cv2.putText(im, room, (10, 26), 0, .8, (255, 0, 255), 2, cv2.LINE_AA); T.append(cv2.resize(im, (740, 240), interpolation=cv2.INTER_AREA))
    T += [np.zeros_like(T[0])] * (-len(T) % 3); cv2.imwrite(path, np.concatenate([np.concatenate(T[i:i + 3], 1) for i in range(0, len(T), 3)], 0), [cv2.IMWRITE_JPEG_QUALITY, 90])


def main():
    a = sys.argv[1:]; sh = None; n = None
    if "--sheet" in a: i = a.index("--sheet"); sh = a[i + 1]; del a[i:i + 2]
    dst = R + "data/rooms/"
    if "--out" in a: i = a.index("--out"); dst = a[i + 1] + "/"; del a[i:i + 2]
    if "--sources" in a: i = a.index("--sources"); sources(a[i + 1], a[i + 2:]); return
    if "--all" in a: a = sorted(os.path.basename(f)[:-4] for f in glob.glob(SC + "room3/*.cpp") if os.path.exists(SC + "bg_" + os.path.basename(f)[:-4] + ".js"))
    rows = []; bad = []
    for room in a:
        try:
            with tempfile.TemporaryDirectory() as T: o, x = bake(room, measure(room, T))
        except Exception as e: bad.append(room); print(room, "FAILED", repr(e)[:300]); continue
        json.dump(o, open(f"{dst}{room}_stage.json", "w")); rows.append((room, x)); print(room, os.path.getsize(f"{dst}{room}_stage.json") // 1024, "KB bounce r l u d f b", "x %.2f" % x["kb"], np.round(x["kb"] * x["Eb"].mean((0, 1)).max(-1), 2).tolist(), "expo", o["expo"], "around %.3f" % x["around"], "card x%.2f..%.2f" % (x["card"].min(), x["card"].max()), [c["w"] for c in o["casters"]], "wet", o["wet"], "water", o["water"], "sat", o["sat"], "ink", o["ink"], "outdoor", o["outdoor"])
    if sh: sheet(rows, sh)
    if bad: sys.exit("failed: " + " ".join(bad))


if __name__ == "__main__": main()
