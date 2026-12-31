#!/usr/bin/env python3
"""What can move in a fight room, taken from the room's own model (2026-12-31): data/rooms/<room>_move.json and assets/art/rooms/<room>_move.webp.

    python3 tools/art/room_move.py <room> ...        # about 20 s each; --look <folder> also writes a picture of what was found

The rooms are built in space (art/party/scenes/room3/<room>.cpp), so nobody has to paint a mask: room3/move_map.h says what each point of the finished
picture is, and this turns it into a map in the painting's own units (1480 x 624: rows 480..624 are <room>_low.webp):
  <room>_move.webp   R  how much of this point is lying water      G  falling water      B  how much light off the water reaches this wall      A  how far off the room is there, log2(z / 2) / 5.3
  "map" (half floats, 370 x 162 over rows 300..624)   r, g  where a point of the water is along its stream and across it, metres (a still pool: its place on the floor)
                                                       b  metres to the nearest shore       a  how far this water runs: 1 the stream, 0 standing
scripts/room_alive.gd plays it, shaders/room_fx.gdshader draws it. What a room's water does (speed, where it comes in, drips) is in ROOMS below.
Bake a room again whenever its scene is drawn again."""
import base64, json, os, re, subprocess as s, sys, tempfile, zlib
import numpy as np, cv2
import scipy.sparse as sp, scipy.sparse.linalg as sl, scipy.ndimage as nd
from PIL import Image

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")) + "/"; SC = R + "art/party/scenes/room3/"
W, H, TOP = 1480, 624, 300; MW, MH = 370, 162
# still: a pool, its surface stirred a little by the air. stream: "from" and "to" are places on the floor (metres x, z; "to" one number: over its whole width at that z) where it comes in and where it leaves; "speed" m/s.
# chop: how steep the ripples are (1 plain). glint: how bright the light on them. shimmer: light thrown up on the walls. fall: how fast falling water falls, m/s, and how white it is.
# gust: wind that goes over still water in patches. rain: how thick (0 to 1); rain_at: only there: x, z, metres round it, and what share falls elsewhere.
# simmer: rate a second, box x0 x1 z0 z1: it breaks at the top here and there, boiling or marsh gas.
# drips: [x, z, height it falls from, seconds between]. foam: how much the water carries. steam, mist: [x, y, z, width] in metres
ROOMS = {
    # III, the Boiling Baths
    "baths_cistern": dict(stream=dict(frm=[1.0, 25.0], to=2.7, speed=.62), chop=1.0, glint=.8, foam=1.0, fall=dict(speed=2.6, white=.9),
                          drips=[[-.55, 7.6, 7.2, 3.1], [.1, 11.2, 9.0, 4.7], [-1.35, 5.4, 8.0, 5.9]]),
    "baths_pool": dict(chop=1.0, glint=1.0, shimmer=.55, simmer=dict(rate=1.2, box=[-8, 8, 9.0, 12.5]), drips=[[-2.2, 10.2, 5.4, 4.3], [3.4, 10.8, 5.4, 6.1]]),
    "baths_boss": dict(chop=1.6, glint=1.0, shimmer=.5, simmer=dict(rate=4.0, box=[1.5, 7.0, 10.5, 15.0])),
    "baths_furnace": dict(chop=.7, glint=.9, shimmer=.0),
    # I, the Drowned Kingdom: what the sea left behind drips on
    "brine_grotto": dict(chop=1.15, glint=1.0, shimmer=.8, drips=[[.55, 5.6, 5.0, 2.6], [2.6, 10.6, 6.0, 3.4], [-.1, 4.4, 4.6, 5.1], [4.3, 12.0, 7.0, 4.1]]),
    "throne": dict(chop=.55, glint=.9, shimmer=.25, drips=[[-.2, 6.9, 9.0, 3.9], [.55, 3.4, 8.0, 5.6], [-3.9, 7.4, 8.5, 4.7]]),
    "belfry": dict(chop=.55, glint=.9, shimmer=.35, drips=[[.35, 5.2, 9.0, 2.9], [.8, 5.6, 8.5, 4.9], [-.9, 4.4, 8.0, 6.3]]),
    "ossuary": dict(chop=.45, glint=.9, shimmer=.2, drips=[[-.9, 4.5, 4.4, 3.7], [.3, 9.8, 5.0, 5.2]]),
    "nave": dict(chop=.45, glint=.9, drips=[[.0, 4.0, 7.5, 4.4]]),
    # II, the Rotmire: water that hardly moves, and then a breath of wind goes over it
    "mire_boss": dict(chop=1.15, glint=.7, gust=1.0, simmer=dict(rate=.5, box=[-4, 4, 3.6, 14])),
    "mire_drown": dict(chop=.9, glint=.6, gust=1.0, simmer=dict(rate=.45, box=[-3, 3, 3.0, 12])),
    "mire_hut": dict(chop=1.0, glint=.6, gust=1.0),
    "mire_bog": dict(chop=.8, glint=.6, gust=.8, simmer=dict(rate=.5, box=[-2.5, 3.5, 3.5, 11])),
    # V, the Storm Foundry: rain
    "foundry_roof": dict(chop=1.1, glint=.9, gust=.8, rain=.75),
    "foundry_mould": dict(chop=.45, glint=.9, rain=.55, rain_at=[-2.7, 8.6, 3.0, .10]),
    "foundry_boss": dict(chop=.5, glint=.9, rain=.95, rain_at=[-4.3, 11.6, 1.9, .05]),
    # VI, the Stormwrack Coast
    "coast_boss": dict(chop=.8, glint=.9, rain=.7),
    "coast_cliffs": dict(chop=.8, glint=.9, rain=.7),
    "coast_cove": dict(chop=.8, glint=1.0, shimmer=.3, drips=[[1.6, 8.0, 5.0, 3.0], [-.8, 6.0, 4.6, 4.4]]),
    "coast_light": dict(chop=.5, glint=.9, rain=.8),
    # others
    "pits_vent": dict(chop=.7, glint=1.0, shimmer=.5, simmer=dict(rate=2.2, box=[-6, 6, 8.5, 12])),
    "garden_heart": dict(chop=.45, glint=.8, simmer=dict(rate=.3, box=[-4, 2, 4, 9])),
}


def ids(room):
    src = open(SC + room + ".cpp").read(); names = re.search(r"enum\s*\{([^}]*)\}", src)[1]; out = {}; k = -1
    for part in names.split(","):
        part = part.strip()
        if not part: continue
        n, _, v = part.partition("="); k = int(v) if v.strip() else k + 1; out[n.strip()] = k
    return out


def look_of(room):
    f = json.dumps(R + f"art/party/scenes/bg_{room}.js"); js = "const m=require('module'),o=m._load;m._load=function(r,...a){return r.includes('room_kit3')?{room:q=>console.log(JSON.stringify(q.look||{})),P:()=>[0,0],K:()=>1}:o.call(this,r,...a)};require(" + f + ")"
    return json.loads(s.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])


def walk(room, rays=1.5, skip=-1):
    """what every point is: distance, id, normal"""
    keep = os.environ.get("MOVE_KEEP", "")      # a folder: the walk is kept there while a room is being tuned
    if keep and os.path.exists(f"{keep}/{room}{'_s%d' % skip if skip >= 0 else ''}.npy"): return np.load(f"{keep}/{room}{'_s%d' % skip if skip >= 0 else ''}.npy")
    with tempfile.TemporaryDirectory() as T:
        b = T + "/" + room; s.run(["g++", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-w", "-DUNITE=1", "-DGCELL=.12f", f"-DSKIP_ID={skip}", "-o", b + ".bin", SC + room + ".cpp"], check=True); s.run([b + ".bin", b, str(rays), "m"], check=True)
        h = np.fromfile(b + ".move", "<i4", 3); a = np.fromfile(b + ".move", "<f4", offset=12).reshape(h[1], h[0], h[2])
    if keep: np.save(f"{keep}/{room}{'_s%d' % skip if skip >= 0 else ''}.npy", a)
    return a


def place(shape):
    """the floor's own metres under each point of a picture of rows TOP..H (water lies at about 0)"""
    h, w = shape; y = TOP + (np.arange(h) + .5) * (H - TOP) / h; x = (np.arange(w) + .5) * W / w; z = 1.2 * 652 / np.maximum(y - 300, 4.); z = np.repeat(z[:, None], w, 1); return (x[None] - 740) * z / 652, z


# kept exactly as it is, no smaller copies
IMPORT = """[remap]

importer="texture"
type="CompressedTexture2D"

[deps]

source_file="res://assets/art/rooms/%s_move.webp"

[params]

compress/mode=0
compress/high_quality=false
compress/lossy_quality=0.92
compress/hdr_compression=1
compress/normal_map=0
compress/channel_pack=0
mipmaps/generate=false
mipmaps/limit=-1
roughness/mode=0
roughness/src_normal=""
process/fix_alpha_border=false
process/premult_alpha=false
process/normal_map_invert_y=false
process/hdr_as_srgb=false
process/hdr_clamp_exposure=false
process/size_limit=0
detect_3d/compress_to=1
"""

CELL = .06


def stream(wet, XF, ZF, X, Z, frm, to):
    """along and across a stream, metres: the water is let run from `frm` to `to` over the floor, and its course straightened out"""
    x0, x1, z0, z1 = XF[wet].min() - .3, XF[wet].max() + .3, ZF[wet].min() - .1, min(ZF[wet].max() + .3, 28); nx, nz = int((x1 - x0) / CELL), int((z1 - z0) / CELL)
    gx = x0 + (np.arange(nx) + .5) * CELL; gz = z0 + (np.arange(nz) + .5) * CELL; px = 740 + gx[None] * 652 / gz[:, None]; py = np.repeat((300 + 1.2 * 652 / gz)[:, None], nx, 1)
    m = nd.map_coordinates(wet.astype(float), [(py - TOP) * wet.shape[0] / (H - TOP) - .5, px * wet.shape[1] / W - .5], order=1, cval=0) > .4
    m = nd.binary_closing(m, iterations=3, border_value=0) | m
    at = lambda p: (int((p[1] - z0) / CELL), int((p[0] - x0) / CELL))
    def near(p):
        a = at(p); d = nd.distance_transform_edt(~m, return_indices=True)[1]; a = (np.clip(a[0], 0, nz - 1), np.clip(a[1], 0, nx - 1)); return d[0][a], d[1][a]
    wide = to if isinstance(to, (int, float)) else None      # it leaves over its whole width at this distance
    if wide is not None: q = np.nonzero(m[int((wide - z0) / CELL)])[0]; to = [x0 + np.median(q) * CELL, wide]
    a, b = near(frm), near(to); lab = nd.label(m)[0]
    # gaps where something stands before the stream are bridged
    k = 0
    while lab[a] != lab[b] and k < 40: k += 1; m = nd.binary_dilation(m); lab = nd.label(m)[0]
    if lab[a] != lab[b]: sys.exit("the stream does not run from its spring to its mouth")
    run = lab == lab[a]; zz, xx = np.nonzero(run); n = len(zz); idx = -np.ones(run.shape, int); idx[zz, xx] = np.arange(n)
    src = (zz - a[0]) ** 2 + (xx - a[1]) ** 2 < 36; snk = (zz - b[0]) ** 2 + (xx - b[1]) ** 2 < 36 if wide is None else zz <= b[0]
    def edges():
        for dz, dx in ((0, 1), (1, 0)):
            q = idx[:run.shape[0] - dz, :run.shape[1] - dx]; r = idx[dz:, dx:]; ok = (q >= 0) & (r >= 0); yield q[ok], r[ok], (dz, dx)
    E = list(edges()); I = np.concatenate([e[0] for e in E]); J = np.concatenate([e[1] for e in E]); ne = len(I); G = sp.csr_matrix((np.r_[np.ones(ne), -np.ones(ne)], (np.r_[np.arange(ne)] .repeat(1).tolist() * 2, np.r_[J, I])), (ne, n))
    fix = src | snk; pin = sp.diags(fix * 1e4 + 1e-9); phi = sl.spsolve((G.T @ G + pin).tocsc(), fix * 1e4 * np.where(snk, 1., 0.))      # it falls from spring to mouth
    P = np.zeros(run.shape); P[zz, xx] = phi
    def slope(P, ax):      # on the water only
        d = np.zeros(run.shape); c = np.zeros(run.shape)
        if ax: ok = run[:, 1:] & run[:, :-1]; g = (P[:, 1:] - P[:, :-1]) * ok; d[:, 1:] += g; d[:, :-1] += g; c[:, 1:] += ok; c[:, :-1] += ok
        else: ok = run[1:] & run[:-1]; g = (P[1:] - P[:-1]) * ok; d[1:] += g; d[:-1] += g; c[1:] += ok; c[:-1] += ok
        return d / np.maximum(c, 1)
    vx, vz = slope(P, 1), slope(P, 0); bl = lambda v: nd.gaussian_filter(v * run, 3) / np.maximum(nd.gaussian_filter(run * 1., 3), 1e-3); q = np.hypot(vx, vz) + 1e-12; vx, vz = bl(vx / q), bl(vz / q); q = np.hypot(vx, vz) + 1e-6; vx, vz = vx / q, vz / q
    def pour(tx, tz):      # the surface whose slope is (tx, tz) as nearly as can be
        tgt = np.concatenate([((t.ravel()[np.ravel_multi_index((zz[e[0]], xx[e[0]]), run.shape)] + t.ravel()[np.ravel_multi_index((zz[e[1]], xx[e[1]]), run.shape)]) / 2) for e, t in zip(E, (tx, tz))]) * CELL
        L = (G.T @ G + sp.eye(n) * 1e-9).tocsc(); r = np.zeros(run.shape); v = sl.spsolve(L, G.T @ tgt); r[zz, xx] = v - v.min(); return r
    D, C = pour(vx, vz), pour(-vz, vx); D -= D[a]; inv = nd.distance_transform_edt(~run, return_indices=True)[1]; D, C = D[inv[0], inv[1]], C[inv[0], inv[1]]
    gi = [(Z - z0) / CELL - .5, (X - x0) / CELL - .5]; return [nd.map_coordinates(v, gi, order=1, mode="nearest") for v in (D, C)] + [nd.map_coordinates(nd.binary_dilation(run, iterations=2) * 1., gi, order=0, cval=0)]


def bake(room, look=None):
    fires = json.load(open(R + "tools/art/room_fires.json")) if os.path.exists(R + "tools/art/room_fires.json") else {}      # rooms whose painted flames were taken out (room_plate.py)
    c = ROOMS.get(room, {}); F = walk(room, skip=ids(room)["FLAME"]) if room in fires else walk(room); I = ids(room); idn = F[..., 1].astype(int) % 1000; k = F.shape[0] / H; small = lambda m: cv2.resize(m.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
    wet = idn == I.get(c.get("water", "WATER"), -99); fall = np.isin(idn, [I[n] for n in c.get("falls", ["FALLW"]) if n in I])
    cov, fal = small(wet), small(fall)
    # light off the water on what stands round it
    y = (np.arange(F.shape[0]) + .5) / k; x = (np.arange(F.shape[1]) + .5) / k; Zp = F[..., 0]; Yp = 1.2 - (y[:, None] - 300) * Zp / 652; Xp = (x[None] - 740) * Zp / 652; shim = np.zeros(wet.shape)
    if c.get("shimmer"):
        g = .1; gx, gz = 260, 300; occ = np.zeros((gz, gx), bool); xi, zi = ((Xp[wet] + 13) / g).astype(int), (Zp[wet] / g).astype(int); ok = (xi >= 0) & (xi < gx) & (zi >= 0) & (zi < gz); occ[zi[ok], xi[ok]] = True; occ = nd.binary_closing(occ, iterations=4); d = nd.distance_transform_edt(~occ) * g
        dd = d[np.clip((Zp / g).astype(int), 0, gz - 1), np.clip(((Xp + 13) / g).astype(int), 0, gx - 1)]; shim = np.exp(-dd / 1.1) * np.exp(-np.maximum(Yp, 0) / 2.0) * np.clip(1.1 - np.maximum(F[..., 3], 0) * 1.0, 0, 1) * ~wet * ~fall * (Zp < 34)
    dz = cv2.resize(np.where(F[..., 1] > 0, F[..., 0], 99.).astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST)
    if room not in ROOMS: cov, fal = cov * 0, fal * 0
    out = np.dstack([cov, fal, small(shim), np.clip(np.log2(np.maximum(dz, 2) / 2) / 5.3, 0, 1)]); Image.fromarray((out * 255 + .5).clip(0, 255).astype(np.uint8)).save(f"{R}assets/art/rooms/{room}_move.webp", lossless=True, quality=100, method=6, exact=True)
    # where on its stream each point of the water is
    X, Z = place((MH, MW)); fine = cv2.resize(wet[int(TOP * k):].astype(np.float32), (MW * 4, MH * 4), interpolation=cv2.INTER_AREA) > .5; XF, ZF = place(fine.shape)
    A, B, run = np.zeros(X.shape), np.zeros(X.shape), np.zeros(X.shape)      # (still water: the shader has its place from the picture)
    if "stream" in c:
        st = c["stream"]; a, b, r = stream(fine, XF, ZF, X, Z, st["frm"], st["to"]); A, B, run = np.where(r > .5, a, 0), np.where(r > .5, b, 0), r
    shore = np.zeros(X.shape); g = .04      # metres to the shore, over the floor
    zs = np.arange(1.9, 30, g); xs = np.arange(-14, 14, g); py, px = 300 + 1.2 * 652 / zs, 740 + xs[None] * 652 / zs[:, None]; on = nd.map_coordinates(fine * 1., [(np.repeat(py[:, None], len(xs), 1) - TOP) * fine.shape[0] / (H - TOP) - .5, px * fine.shape[1] / W - .5], order=1, mode="nearest") > .5
    dist = nd.distance_transform_edt(on) * g; shore = nd.map_coordinates(dist, [(Z - zs[0]) / g, (X - xs[0]) / g], order=1, mode="nearest")
    t = np.dstack([A, B, np.minimum(shore, 4), run]).astype("<f2").tobytes()
    d = {"room": room, "made_by": "tools/art/room_move.py", "map": {"w": MW, "h": MH, "n": len(t), "z": base64.b64encode(zlib.compress(t, 9)).decode()}}
    if room not in ROOMS: del d["map"]
    fall_ = look_of(room).get("streaks"); done = json.load(open(R + "tools/art/room_weather_done.json")) if os.path.exists(R + "tools/art/room_weather_done.json") else {}
    if fall_ and room in done: d["falling"] = fall_      # what the painter let fall there, off the picture and in the game's hands (room_weather.py)
    pic = np.zeros((H, W, 3), np.float32); im = lambda l, h: np.array(Image.open(f"{R}assets/art/rooms/{room}_{l}.webp").convert("RGB").resize((W, h), Image.LANCZOS), np.float32) / 255; pic[:480] = im("far", 480); pic[468:] = im("low", 156)
    top = lambda m, q: [round(float(v), 3) for v in np.median(pic[m][pic[m].sum(1) >= np.percentile(pic[m].sum(1), q)], 0)]      # the palest of it as painted: what a crest or a torn sheet may turn to, in this room's light
    if (cov > .9).sum() > 50: d["pale"] = top(cov > .9, 97)
    if fal.max() > .2: d["white"] = top(fal > .6, 90)
    if fal.max() > .2:      # the falling water: how far off it is (a metre there is 652 / z units), its top and foot
        ys, xs_ = np.nonzero(fal > .3); lab, nl = nd.label(nd.binary_dilation(fal > .3, iterations=5)); d["falls"] = []
        for i in range(1, nl + 1):
            q = (lab == i) & (fal > .3)
            if q.sum() < 40: continue
            yy, xx = np.nonzero(q); zf = float(np.median(cv2.resize(Zp.astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST)[q])); d["falls"].append({"x": [int(xx.min()), int(xx.max())], "y": [int(yy.min()), int(yy.max())], "z": round(zf, 2)})
    if room in fires: d["fires"] = fires[room]
    ip = f"{R}assets/art/rooms/{room}_move.webp.import"
    if not os.path.exists(ip): open(ip, "w").write(IMPORT % room)
    d.update({k_: v for k_, v in c.items() if k_ not in ("water", "falls")}); json.dump(d, open(f"{R}data/rooms/{room}_move.json", "w"), separators=(",", ":"))
    print(f"{room}: water {100 * cov.mean():.1f}% of the picture, falling {100 * fal.mean():.2f}%, falls {d.get('falls')}, file {os.path.getsize(f'{R}data/rooms/{room}_move.json') // 1024} KB, map {os.path.getsize(f'{R}assets/art/rooms/{room}_move.webp') // 1024} KB")
    if look:
        os.makedirs(look, exist_ok=True); up = lambda v: cv2.resize(v.astype(np.float32), (W, H - TOP)); a, b = up(A), up(B); q = np.dstack([np.modf(a * 2)[0] % 1, np.modf(b * 4)[0] % 1, up(run)]) * (cov[TOP:, :, None] > .3); Image.fromarray(np.vstack([(out[TOP:, :, :3] * 255 + out[TOP:, :, 3:] * [90, 90, 0]), q * 255]).clip(0, 255).astype(np.uint8)).save(f"{look}/{room}_move.png")


if __name__ == "__main__":
    a = sys.argv[1:]; look = None
    if "--look" in a: i = a.index("--look"); look = a[i + 1]; del a[i:i + 2]
    for r in (a or ROOMS): bake(r, look)
