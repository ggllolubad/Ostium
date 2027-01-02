#!/usr/bin/env python3
"""The clouds of a fight room, so that they can drift (2026-12-31). NO DRAWING IS MOVED OR BENT: the painted sky stays where it is, and only how light it is changes, by as much as the clouds
that the room's own model put there would change it if the wind carried them on.

    python3 tools/art/room_sky.py <room> ...        # a minute each; --look <folder> also writes what it would look like after a while

The skies were made by a formula in the room's .cpp: noise over the direction one looks in. CLOUDS below holds that noise again, as up to three numbers a point (how much cloud; how much of its
lit side; what else that room's sky has), for a wide strip of sky of which the painting shows the middle. What each of the three does to the painted colour, here and there in the sky (round a moon more than
elsewhere), is measured from the painting itself. Writes
  <room>_sky.webp    two strips, the three numbers in r, g, b: above, clouds of the same kind out of a better noise, which drift (it joins up with itself at its ends); below, those of the painting
  <room>_skyk.webp   three pictures one above the other: what each number does to the colour (0.5: nothing)
  <room>_skyr.webp   what of the painted clouds none of them accounts for
  <room>_skym.webp   where there is sky
  data/rooms/<room>_move.json   "sky": how the strip lies over the picture, how fast it goes
scripts/room_alive.gd plays it, shaders/room_fx.gdshader draws it (room_sky.gdshaderinc)."""
import hashlib, json, os, re, subprocess as s, sys, tempfile
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import room_move as rm, room_hang as rh
Image.MAX_IMAGE_PIXELS = None; ART = rm.R + "assets/art/rooms/"
# X: across, as the noise has it (az * per); e: how high (0: straight up the picture, y / z; 1: as an angle over the horizon); per: how much wider the sky grows toward the horizon, k / (e + a).
# n: the lines of C++ that give b[0..2], 0 to 1. wind: units of X a second (over 0: to the left). lit: the clouds have an edge toward a light standing at (x / z, y / z): b[2] holds the noise itself.
COAST = """v3 q = V(X * 1.5f, 0, 1.6f / (.40f + e)); q = q + .30f * V(ns(q * 1.3f), ns(q * 1.3f + V(5, 0, 0)), 0); float c = .5f + .5f * (ns(q * 1.1f) + .5f * ns(q * 2.3f + V(1, 2, 3)) + .28f * ns(q * 4.7f) + .15f * ns(q * 9.7f));
  b[0] = ss(.30f, .55f, c); b[1] = ss(.50f, .86f, c); b[2] = sat(.5f + .55f * (c - .5f));"""
FEN = """float y = fmaxf(e, 0); v3 q = V(X * .55f, 1.35f / (y + .16f), 2); float n = fbm(q, 5), m = fbm(q * .45f + V(3, 1, 0), 4), n2 = fbm(q + V(0, .16f, 0), 5), h = n + .5f * m;
  b[0] = ss(-.08f, .22f, h) * ss(.02f, .09f, y); b[1] = b[0] * sat((n2 - n) * 3.2f + .35f);"""
STORM = """float y = fmaxf(e, 0); v3 q = V(X * %s, 1.6f * %s / (y + .30f), %s); float n = fbm(q, 5), m = fbm(q * .42f + V(3, 1, 0), 4), n2 = fbm(q + V(%s * -.11f, %s * -.16f, 0), 5), h = n + .7f * m, k = %s;
  b[0] = ss(k - .10f, k + .16f, h); b[1] = b[0] * sat((n - n2) * 3.4f + .35f);"""
storm = lambda sc, cover, dx, dy, seed: STORM % tuple(f"{float(v)}f" for v in (sc, sc, seed, dx, dy, cover))
PALE = """float y = fmaxf(e, 0), n = fbm(V(X * 1.3f, y * 7.f, %d), 5), n2 = fbm(V(X * 1.3f, y * 7.f + .3f, %d), 5); b[0] = ss(-.02f, .30f, n); b[1] = b[0] * sat(.5f + (n - n2) * 2.6f);"""
C = lambda lit, wind: dict(e=0, per=[1., .40], n=COAST, lit=lit, wind=wind)
# beam: a lamp's beam in the air before the clouds: its height in the picture, half as wide as, wider with every unit from this x, and the light it adds (measured on the painting)
# least: no cloud that comes by gets darker than this, or the sails and masts that stand before the sky are gone in it
# left out on purpose: sky_ruins, sky_gate and sky_boss (their great clouds are bodies in the model, or hardly any sky is seen)
CLOUDS = {
    "coast_boss": dict(C([.27, .12], .040), gain=1.5), "coast_cliffs": C([.55, .16], .020), "coast_cove": dict(C([-.12, .10], .030), gain=1.7), "coast_light": dict(C([0, .30], .020), gain=1.5, beam=[166, 18, .048, 740, .28, .24, .15]),
    "fleet_boss": dict(C([.34, .17], .014), least=[.19, .22, .25]), "fleet_deck": dict(C([-.417, .315], .013), least=[.29, .345, .43]), "fleet_ice": C([.05, .12], .013),
    "mire_boss": dict(e=1, per=[1., .16], n=FEN, wind=.034), "mire_bog": dict(e=1, per=[1., .16], n=FEN, wind=.030), "mire_drown": dict(e=1, per=[1., .16], n=FEN, wind=.030), "mire_hut": dict(e=1, per=[1., .16], n=FEN, wind=.030),
    "garden_hedge": dict(e=1, n=PALE % (9, 9), wind=.006), "garden_walk": dict(e=1, n=PALE % (3, 3), wind=.006),
    "sky_throne": dict(e=1, per=[1., .30], n=storm(.75, -.05, 0., 1., 11), wind=-.014),
    "barrow_boss": dict(e=1, wind=.007, n="""float h = fbm(V(X * 1.7f + .5f * e, e * 7.f, 2), 4) + .45f * fbm(V(X * .7f, e * 3.f, 7), 3); b[0] = ss(-.10f, .26f, h); b[1] = b[0] * (ss(.05f, .22f, h) - ss(.18f, .42f, h)) * ss(.62f, .15f, e);"""),
    "barrow_mound": dict(e=1, wind=.007, n="""float h = fbm(V(X * 1.8f, e * 12.f, 2), 5) + .6f * fbm(V(X * .8f + 3, e * 4.f, 5), 4); b[0] = ss(.02f, .26f, h) * ss(.03f, .16f, e); b[1] = ss(.0f, .12f, h) - ss(.10f, .30f, h);"""),
    "hive_road": dict(e=1, wind=.014, gain=1.6, n="""float n = fbm(V(X * 2.1f + .8f * e, e * 6.5f, 2), 5), m = fbm(V(X * .9f, e * 3.f, 7), 4), n2 = fbm(V(X * 2.1f + .8f * e + .05f, e * 6.5f + .09f, 2), 5); b[0] = sat((n2 - n) * 3.4f + .35f) * ss(.03f, .16f, e); b[1] = ss(.085f + .03f * m, .02f, e);"""),
    "hive_spires": dict(e=1, wind=.016, gain=2.4, n="""float n = fbm(V(X * 1.9f + .9f * e, e * 6.5f, 2), 5), m = fbm(V(X * .8f, e * 3.f, 7), 4), n2 = fbm(V(X * 1.9f + .9f * e, e * 6.5f - .10f, 2), 5), ed = .135f + .05f * m + .025f * n; b[0] = sat((n2 - n) * 3.2f + .4f) * ss(.45f, .10f, e); b[1] = ss(ed + .035f, ed - .05f, e);"""),
    "pyre_stake": dict(e=1, wind=-.013, odd=9, calm=2.4, sun=[335.8, 155.3, 22], n="""float n = fbm(V(X * 3.2f + .6f * e, e * 13.f, 2), 5), m = fbm(V(X * 1.3f, e * 5.f, 7), 4); b[0] = ss(.02f, .30f, n + .5f * m + .25f * ss(.12f, .4f, e) - .12f); b[1] = b[0] * ss(.05f, .4f, e);"""),
    "foundry_roof": dict(e=0, id="SKYI", odd=.5, gain=1.6, fit=((700, .3),), calm=3.2, wind=.013, n="""float x = X * 44, y = 1.2f + e * 44, n = fbm(V(x * .085f + 4, y * .16f, 1), 5), m = fbm(V(x * .03f + 2, y * .09f, 6), 3); b[0] = sat(.5f + .9f * n); b[1] = sat(.5f + .9f * m);"""),
}
SRC = """#define main main_
#include "%s"
#undef main
static void N(float X, float e, float *b) { b[0] = b[1] = b[2] = 0; %s }
// the same clouds out of a better noise, for what drifts by: the painters' noise (ns) has its cells' straight sides in it, and a straight side that slides over the sky is seen
static float GK = 1; static v3 gg(int x, int y, int z) { return V(h1(x, y, z + 911) * 2 - 1, h1(x + 371, y, z) * 2 - 1, h1(x, y + 733, z) * 2 - 1); }
static float gn(v3 p) { p = V(.80f * p.x + .36f * p.y - .48f * p.z + 3.1f, -.60f * p.x + .48f * p.y - .64f * p.z + 1.7f, .80f * p.y + .60f * p.z + 5.3f); float fx = floorf(p.x), fy = floorf(p.y), fz = floorf(p.z), u = p.x - fx, v = p.y - fy, w = p.z - fz, s = 0; auto q = [](float a) { return a * a * a * (a * (a * 6 - 15) + 10); };
  for (int i = 0; i < 8; i++) { int a = i & 1, b = i >> 1 & 1, c = i >> 2; s += dot(gg((int)fx + a, (int)fy + b, (int)fz + c), V(u - a, v - b, w - c)) * (a ? q(u) : 1 - q(u)) * (b ? q(v) : 1 - q(v)) * (c ? q(w) : 1 - q(w)); } return s * GK; }
static float gfbm(v3 p, int o) { float s = 0, a = .5f; for (int i = 0; i < o; i++) { s += a * gn(p); p = p * 2.03f + V(7.1f, 3.7f, 1.3f); a *= .5f; } return s; }
static void N1(float X, float e, float *b) { b[0] = b[1] = b[2] = 0; %s }
int main(int c, char **v) { float h[7]; FILE *f = fopen(v[1], "rb"); fread(h, 4, 7, f); fclose(f); int mode = h[0], W = h[1], H = h[2]; { double a = 0, b = 0; for (int i = 0; i < 200000; i++) { v3 p = V(h1(i, 1) * 300, h1(i, 2) * 300, h1(i, 3) * 300); float x = ns(p), y = gn(p); a += x * x; b += y * y; } GK = sqrt(a / b); } auto N2 = mode == 2 ? N1 : N; std::vector<float> A((size_t)W * H * 3); const float P = h[3], e1 = h[4], pk = h[5], pa = h[6]; const int ang = atoi(v[3]);
  #pragma omp parallel for
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { float *b = &A[((size_t)y * W + x) * 3];
    if (mode == 0) { float az = (x + .5f - 740 * (W / 1480.f)) / (652 * (W / 1480.f)), vv = (300 - (y + .5f) * 480 / H) / 652, e = ang ? vv / sqrtf(1 + az * az) : vv; float per = pa > 0 ? pk / (fmaxf(e, 0) + pa) : 1; N(az * per, e, b); }
    else { float X = ((x + .5f) / W - .5f) * P, e = e1 * (1 - (y + .5f) / H), a[3], z = .14f * P, u = X - (P * .5f - z); N2(X, e, b); if (u > 0) { N2(X - P, e, a); float k = ss(0, z, u), r = 1 / sqrtf(k * k + (1 - k) * (1 - k)); for (int i = 0; i < 3; i++) b[i] = sat(mixf(mixf(b[i], a[i], k), .5f + (mixf(b[i], a[i], k) - .5f) * r, .0f)); } } }
  f = fopen(v[2], "wb"); fwrite(A.data(), 4, A.size(), f); fclose(f); }
"""


def noise(room, T, *head, ang=0):
    exe = f"{T}/n"
    if not os.path.exists(exe):
        open(f"{T}/n.cpp", "w").write(SRC % ("", CLOUDS[room]["n"], re.sub(r"\bfbm\(", "gfbm(", re.sub(r"\bns\(", "gn(", CLOUDS[room]["n"])))); inc = '#include <cstdio>\n#include <vector>\n#include "' + rm.SC + 'march.h"\n'
        src = open(f"{T}/n.cpp").read().split("\n", 3)[3]; open(f"{T}/n.cpp", "w").write(inc + src); s.run(["g++", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-w", "-I" + rm.SC, "-o", exe, f"{T}/n.cpp"], check=True)
    np.array(head, "<f4").tofile(f"{T}/h"); s.run([exe, f"{T}/h", f"{T}/o", str(ang)], check=True); return np.fromfile(f"{T}/o", "<f4").reshape(int(head[2]), int(head[1]), 3)


def rimmed(c, B, tile=None):
    """the edge of a cloud that looks toward the light: the noise here less the noise a little nearer the light (as in room_sky.gdshaderinc)"""
    h, w = B.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); u = (x + .5 - w / 2) / (652 * w / 1480); v = (300 - (y + .5) * 480 / h) / 652; dx, dy = c["lit"][0] - u, c["lit"][1] - v; L = np.hypot(dx, dy) + 1e-3; k = 652 * w / 1480
    b = cv2.remap(B[..., 2], x + .05 * dx / L * k, y - .05 * dy / L * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); o = B.copy(); o[..., 2] = np.clip((B[..., 2] - b) / .55 * 2.6, 0, 1); return o


def go(room, look=None):
    c = CLOUDS[room]; src = open(rm.SC + room + ".cpp").read(); d = re.search(r"#define SKY_ID (\d+)", src); I = rm.ids(room); ID = I[c["id"]] if "id" in c else int(d[1]) if d else I["SKY"]; G = rm.walk(room, 2.0, gone=rh.boxes(room, I) if room in rh.HANGS else ""); m = (G[..., 1].astype(int) % 1000 == ID)[:960].astype(np.float32); pk, pa = c.get("per", [1., 0.])
    yy = (np.arange(960) + .5) / 2; e1 = 300 / 652 * 1.01; span = 1.135 * (pk / pa if pa else 1); low = 300 - yy[np.nonzero(m.sum(1) > 4)[0].max()]      # how low the sky goes: what the strip has to hold grows toward the horizon
    if pa: span = 1.135 * pk / (max(low / 652, .0) + pa)
    P = round(2 * span * 1.18, 3); W = int(min(2560, max(1024, P / (pk / (e1 + pa) if pa else 1) * 652 * .62))); H = 300
    with tempfile.TemporaryDirectory() as T:
        B = noise(room, T, 0, 1480, 480, P, e1, pk, pa, ang=c["e"]); t = noise(room, T, 1, W, H, P, e1, pk, pa); t2 = noise(room, T, 2, W, H, P, e1, pk, pa)
    if "calm" in c and not json.load(open(f"{rm.R}data/rooms/{room}_move.json")).get("sky", {}).get("calm"):      # the painted sky's grain (points, as wide as `calm`): it stood still while the clouds went by under it. Smoothed in the painting, once; not beside what stands before the sky
        p_ = f"{ART}{room}_far.webp"; im = np.array(Image.open(p_).convert("RGB")).astype(np.float32); mm = cv2.resize(m, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_LINEAR); in_ = cv2.erode((mm > .99).astype(np.float32), np.ones((15, 15))); sg = c["calm"] * 3.5; bl = cv2.GaussianBlur(im * in_[..., None], (0, 0), sg) / np.maximum(cv2.GaussianBlur(in_, (0, 0), sg), 1e-3)[..., None]; a_ = cv2.GaussianBlur(cv2.erode(in_, np.ones((5, 5))), (0, 0), 2.5)[..., None]; im = im * (1 - a_) + bl * a_; Image.fromarray((im + .5).clip(0, 255).astype(np.uint8)).save(p_, quality=92, method=5)
        mk = rm.R + "tools/art/room_weather_done.json"; dn = json.load(open(mk))
        if room in dn: dn[room] = hashlib.md5(open(p_, "rb").read()).hexdigest(); json.dump(dn, open(mk, "w"), indent=0, sort_keys=True)
    B0 = rimmed(c, B) if "lit" in c else B
    far = np.array(Image.open(f"{ART}{room}_far.webp").convert("RGB").resize((1480, 480), Image.BOX), np.float32) / 255; M = cv2.resize(m, (1480, 480), interpolation=cv2.INTER_AREA)
    if "beam" in c: q_ = c["beam"]; gy_, gx_ = np.mgrid[0:480, 0:1480] + .5; far = far - (M * np.exp(-((gy_ - q_[0]) / (q_[1] + q_[2] * np.abs(gx_ - q_[3]))) ** 2))[..., None].astype(np.float32) * np.float32(q_[4:])      # a lamp's beam stands before the clouds: it is no part of them
    M_ = cv2.erode(M, np.ones((7, 7)))
    if "sun" in c: gy_, gx_ = np.mgrid[0:480, 0:1480] + .5; M_ = M_ * (np.hypot(gx_ - c["sun"][0], gy_ - c["sun"][1]) > c["sun"][2])      # (x, y, how far: a disc in the sky is no cloud: it stays as painted, and the clouds go over it)
    # what each number does to the colour, place by place: the nearest fit over a stretch of sky, leaning on a wider one where the stretch says little
    # (the slow glow of the sky is taken from both first, or the fit gives the clouds the credit for it)
    wide = lambda a: cv2.GaussianBlur(a * M_[..., None], (0, 0), 42) / np.maximum(cv2.GaussianBlur(M_, (0, 0), 42), 1e-3)[..., None]; fh = (far - wide(far)).astype(np.float64); D = (B0 - wide(B0)).astype(np.float64); sm = lambda a, sg: cv2.GaussianBlur(a, (0, 0), sg / 4, borderType=cv2.BORDER_CONSTANT); N3 = 3
    q = lambda a: cv2.resize(a, (370, 120), interpolation=cv2.INTER_AREA); w = q(M_.astype(np.float64)); XX = np.stack([q(M_ * D[..., i] * D[..., j]) for i in range(N3) for j in range(N3)], -1); XY = np.stack([q(M_ * D[..., i] * fh[..., j]) for i in range(N3) for j in range(3)], -1)
    gXX, gXY = XX.sum((0, 1)).reshape(N3, N3) / w.sum(), XY.sum((0, 1)).reshape(N3, 3) / w.sum(); var = np.trace(gXX) / 3; A = np.broadcast_to(np.linalg.solve(gXX + .03 * var * np.eye(N3), gXY), (120, 370, N3, 3)).copy()
    for sg, lam in c.get("fit", ((260, .5), (120, .35))):
        k = lambda a: np.stack([sm(a[..., i], sg) for i in range(a.shape[-1])], -1); n = sm(w, sg)[..., None] + 1e-4; gx = (k(XX) / n).reshape(120, 370, N3, N3); gy = (k(XY) / n).reshape(120, 370, N3, 3); R = lam * var * np.eye(N3); A = np.linalg.solve(gx + R, gy + np.einsum("ij,abjk->abik", R, A))
    A = np.concatenate([A[:, :, :1] * 0, A], 2)
    K = np.stack([cv2.resize(A[:, :, i + 1].astype(np.float32), (1480, 480), interpolation=cv2.INTER_LINEAR) for i in range(3)], 2); base = far - np.einsum("yxij,yxi->yxj", K, B0); was = far[M_ > .9].std(0).mean(); hp = lambda a: a - cv2.GaussianBlur(a, (0, 0), 30); ok = M_ > .9
    # a moon, an eye, whatever stands in the sky and is no cloud: the clouds go by behind it
    off = np.abs(cv2.GaussianBlur((base - wide(base)) * ok[..., None], (0, 0), 2.)).max(-1); keep = 1 - cv2.GaussianBlur(cv2.dilate((off > c.get("odd", .13)).astype(np.float32) * ok, np.ones((9, 9))), (0, 0), 4)
    print(f"{room}: sky on {100 * M.mean():.0f}% of the picture; clouds explain {100 * (1 - ((base - wide(base))[ok] ** 2).sum() / (fh[ok] ** 2).sum()):.0f}% of its light and dark; stands still in it {100 * (1 - keep[ok]).mean():.1f}%; strip {W} x {H}", flush=True)
    # twice as fine: the pen's line round what stands before the sky is not sky, nor is a rope half a point wide
    f2 = np.array(Image.open(f"{ART}{room}_far.webp").convert("RGB").resize((2960, 960), Image.BOX), np.float32).mean(-1) / 255; in2 = cv2.erode(m, np.ones((3, 3))); sky2 = cv2.GaussianBlur(f2 * in2, (0, 0), 14) / np.maximum(cv2.GaussianBlur(in2, (0, 0), 14), 1e-3); near2 = cv2.dilate(1 - m, np.ones((9, 9)))
    M2 = cv2.GaussianBlur(m, (0, 0), .7) * np.where(near2 > 0, np.clip((f2 / np.maximum(sky2, .02) - .50) / .38, 0, 1), 1) * cv2.resize(keep, (2960, 960)); M = cv2.resize(M2, (1480, 480), interpolation=cv2.INTER_AREA); amp = float(np.abs(A[:, :, 1:]).max()); amp = round(max(.05, min(amp, 1.)), 3); enc = lambda a: np.clip(a / amp * .5 + .5, 0, 1); fx, fy = c.get("flat", (42, 42)); slow = lambda a: cv2.GaussianBlur(a * M_[..., None], (0, 0), sigmaX=fx, sigmaY=fy) / np.maximum(cv2.GaussianBlur(M_, (0, 0), sigmaX=fx, sigmaY=fy), 1e-3)[..., None]; soft1 = cv2.GaussianBlur(M_, (0, 0), 1.3)
    rest = np.clip((cv2.GaussianBlur(base * M_[..., None], (0, 0), 1.3) / np.maximum(soft1, 1e-3)[..., None] - slow(base)) * np.clip(soft1 * 1.5, 0, 1)[..., None], -.25, .25)      # the painted clouds the three numbers do not account for: they would stand still behind the others, so they are taken out (flat: where the glow lies in a band, all that is uneven along it)
    S = np.vstack([enc(cv2.resize(A[:, :, i + 1].astype(np.float32), (370, 120))) for i in range(3)]); Image.fromarray((np.clip(cv2.resize(rest.astype(np.float32), (740, 240), interpolation=cv2.INTER_AREA) * 2 + .5, 0, 1) * 255 + .5).astype(np.uint8)).save(f"{ART}{room}_skyr.webp", quality=92, method=6)
    gain = c.get("gain", 1.); mean = B0[ok].mean(0); mean2 = t2.mean((0, 1)); mean2[2] = mean[2] if "lit" in c else mean2[2]; shift = mean - gain * .5 * (mean + mean2)      # (not much more cloud, nor less, than was painted)
    Image.fromarray((np.clip(np.vstack([t2, t]), 0, 1) * 255 + .5).astype(np.uint8)).save(f"{ART}{room}_sky.webp", quality=92, method=6); Image.fromarray((S * 255 + .5).astype(np.uint8)).save(f"{ART}{room}_skyk.webp", lossless=True, method=6); Image.fromarray((M2 * 255 + .5).clip(0, 255).astype(np.uint8)).save(f"{ART}{room}_skym.webp", quality=88, method=6)
    f = f"{rm.R}data/rooms/{room}_move.json"; j = json.load(open(f)) if os.path.exists(f) else dict(room=room, made_by="tools/art/room_sky.py"); j["sky"] = dict(wide=P, top=round(e1, 5), per=[pk, pa], angle=c["e"], amp=amp, wind=c["wind"], gain=gain, shift=[round(float(v), 4) for v in shift], least=c.get("least") or [round(float(v), 3) for v in np.percentile(far[ok], 1., 0)], most=[round(float(v), 3) for v in np.percentile(far[ok], 98.5, 0)], **({"lit": c["lit"]} if "lit" in c else {}), **({"calm": 1} if "calm" in c else {}), **({"beam": c["beam"]} if "beam" in c else {})); json.dump(j, open(f, "w"), separators=(",", ":"))
    if look:
        os.makedirs(look, exist_ok=True); out = [far]; az = (np.arange(1480) + .5 - 740) / 652; v = (300 - (np.arange(480) + .5)) / 652; AZ, V = np.meshgrid(az, v); e = V / np.sqrt(1 + AZ ** 2) if c["e"] else V; per = pk / (np.maximum(e, 0) + pa) if pa else 1.
        get = lambda sec, t: cv2.remap(np.hstack([t, t, t]), (((AZ * per + c["wind"] * sec) / P + .5) % 1 * W + W - .5).astype(np.float32), ((1 - e / e1) * H - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); st = lambda q: rimmed(c, q) if "lit" in c else q; b0 = st(get(0., t))
        lo, hi = (np.array(j["sky"][k], np.float32) for k in ("least", "most"))
        def soft(v, lo, hi, r=.14): v = np.where(v > hi - r, hi - r * np.exp(-np.maximum(v - hi + r, 0) / r), v); return np.where(v < lo + r * .5, lo + r * .5 * np.exp(-np.maximum(lo + r * .5 - v, 0) / (r * .5)), v)
        for sec in (12, 40): out.append(far - M[..., None] * np.clip(rest, -.25, .25) + M[..., None] * np.einsum("yxij,yxi->yxj", K, gain * st(get(sec, t2)) + shift - b0)); out[-1] = np.where(M[..., None] > .01, far + (soft(out[-1], np.minimum(far, lo), np.maximum(far, hi)) - soft(far, np.minimum(far, lo), np.maximum(far, hi))), far)
        Image.fromarray((np.vstack([o[:, 280:1200] for o in out]).clip(0, 1) * 255).astype(np.uint8)).save(f"{look}/{room}_sky.png")


if __name__ == "__main__":
    a = sys.argv[1:]; look = None
    if "--look" in a: i = a.index("--look"); look = a[i + 1]; del a[i:i + 2]
    for r in a or CLOUDS: go(r, look)
