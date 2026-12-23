"""Imports the Living Ink art (art/party pipeline output) into the game.

Rooms:  out/scenes/battle/<world>/<room>_{far,mid,fore}.png (2x of the 1480x480 battle frame)
        -> assets/art/rooms/<room>_{far,mid,fore}.webp and data/rooms/<room>.json (camera: horizon, feet line, figure scale)
Rigs:   out/rig/**/<rig>/NN_<part>.png full-canvas bone layers + rig.json
        -> assets/art/rigs_li/<key>/<layer>.webp, cropped to the ink and scaled by RS
           data/rigs_li/<key>.json: canvas, ground, flip, bones {pivot, parent}, layers [{name, bone, z, pos, size}],
           ink (the drawing's bounds, may reach past the canvas), full_box (where full.webp sits on the canvas),
           variants (swappable layers, e.g. the Elementalist's sign per element), all in the scaled space
        -> assets/art/rigs_li/<key>/full.webp, the rest pose, for portraits, the bestiary and previews

Keys: enemy keys from data/enemies.json (matched by name), heroes by calling, path variants as <calling>__<path>.
Usage: python3 tools/art/import_living_ink.py /path/to/party/out [--only key,key] [--rooms-only|--rigs-only]
"""
import json, os, re, sys, unicodedata, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import limb_dedupe
from PIL import Image
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
RS = 0.6          # rig storage scale: the battle draws rigs at 0.2971 of rig px, so this keeps about 2x detail
Q = 90            # WebP quality
HEROES = {"bulwark": "dirAC_bulwark", "duelist": "dirAC_duelist", "elementalist": "dirAC_elementalist",
          "alchemist": "dirAC2_alchemist", "hexweaver": "dirAC2_hexweaver", "oracle": "dirAC2_oracle",
          "vessel": "worlds/hero_vessel_vessel", "pursuivant": "worlds/hero_pursuivant_pursuivant",
          "billman": "worlds/hero_billman_billman"}
ALIAS = {"thrall": "dirAC2_thrall", "cyclops_smith": "worlds/world_V_sparkblind_smith",
         "hive_queen": "worlds/world_X_hive_queen"}
ELEMENTS = ["fire", "frost", "lightning", "water", "toxin", "void"]


def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().replace("_", " ")
    s = re.sub(r"\bthe\b", "", s)
    return re.sub(r"[^a-z]", "", s)


def rig_map(out):
    src = os.path.join(ROOT, "data", "enemies.json")
    if "--creatures" in sys.argv:   # Gate 3: match against the v3 creature list (build/data_v3/creatures.json)
        src = sys.argv[sys.argv.index("--creatures") + 1]
    E = json.load(open(src))
    by = {}
    for k, v in E.items():
        by[norm(v["name"])] = k
        by[norm(k)] = k
    m = {k: os.path.join(out, "rig", d) for k, d in HEROES.items()}
    for d in sorted(os.listdir(os.path.join(out, "rig", "worlds"))):
        full = os.path.join(out, "rig", "worlds", d)
        hp = re.match(r"hero_paths_[AB]_([a-z]+)_([a-z_]+)$", d) or re.match(r"hero_(pursuivant|billman)_\1_([a-z_]+)$", d)
        if hp:
            m[f"{hp.group(1)}__{hp.group(2)}"] = full
            continue
        w = re.match(r"world_[IVX]+(?:_b)?_(?:[abc]_)?(.*)$", d)
        if not w:
            continue
        k = by.get(norm(w.group(1)))
        if k and k not in m and k not in ALIAS:
            m[k] = full
    for k, d in ALIAS.items():
        m[k] = os.path.join(out, "rig", d)
    missing = [k for k in E if k not in m]
    return m, missing


SRC_SS = 1.0   # the renders' own px per canvas px (rig.json ss, set by import_rig)


def crop_scale(im):
    RS_ = RS / SRC_SS
    bb = im.getchannel("A").getbbox()
    if not bb:
        return None, None
    x0, y0, x1, y1 = max(0, bb[0] - 2), max(0, bb[1] - 2), min(im.width, bb[2] + 2), min(im.height, bb[3] + 2)
    c = im.crop((x0, y0, x1, y1))
    w, h = max(1, round(c.width * RS_)), max(1, round(c.height * RS_))
    # place the scaled crop on the scaled grid: snap the origin and let the size follow
    return c.resize((w, h), Image.LANCZOS), [round(x0 * RS_, 2), round(y0 * RS_, 2)]


def shade_map(flat, passes, box):
    """The relight map of one layer (Cole, 2026-12-07): how lit each pixel is when the light comes from each side,
    from the l/r/u/d passes of render_rig_lit.js against the flat pass, as luminance ratios S (1 = as the flat colour).
    Stored as RGB like a normal map: R = (S_r - S_l) / 2, G = (S_d - S_u) / 2 (both + 0.5), B = mean S / 1.5. The game
    rebuilds a light's shading as mean + R' * x + G' * y for its direction (shaders/rig_lit.gdshader)."""
    def lum(im):
        a = np.asarray(im.crop(box).convert("RGBA"), dtype=np.float32) / 255.0
        lin = np.where(a[..., :3] <= 0.04045, a[..., :3] / 12.92, ((a[..., :3] + 0.055) / 1.055) ** 2.4)
        return lin @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32), a[..., 3]
    f, fa = lum(flat)
    S = {}
    for k, im in passes.items():
        l, _ = lum(im)
        r = np.where(f > 0.004, l / np.maximum(f, 1e-4), 1.0)   # ink and near-black: no shading to carry
        S[k] = np.clip(r, 0.0, 1.5)
    sx = (S["r"] - S["l"]) * 0.5
    sy = (S["d"] - S["u"]) * 0.5
    m = (S["l"] + S["r"] + S["u"] + S["d"]) * 0.25
    out = np.stack([np.clip(sx * 0.5 + 0.5, 0, 1), np.clip(sy * 0.5 + 0.5, 0, 1), np.clip(m / 1.5, 0, 1)], -1)
    out[fa < 0.01] = [0.5, 0.5, 1.0 / 1.5]
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8), "RGB")


BODY_K = 1.0      # how strongly the figure's own roundness turns toward a light (shade_map's slopes, body_normals)


def body_normals(alpha, H):
    """The figure as a rounded body (Cole, 2026-12-07: a lamp to one side should light that side of the whole figure,
    not only the edges of each part): its silhouette (`alpha`, the rest pose's flat layers together) blown up into a
    soft dome whose slopes face out from the middle of every limb and of the body. Returns the dome's normal's x and y
    (screen axes, -1..1) per pixel; H is the canvas height, which sets the dome's reach."""
    from scipy import ndimage
    inside = alpha > 0.5
    D = 0.06 * H
    d = np.minimum(ndimage.distance_transform_edt(inside), D) / D
    h = D * np.sqrt(np.clip(1 - (1 - d) ** 2, 0, 1)) * inside
    h = ndimage.gaussian_filter(h, 0.012 * H)
    gy, gx = np.gradient(h)
    n = np.sqrt(gx * gx + gy * gy + 1)
    return -gx / n, -gy / n


def _floor(im, y):
    """`im` with everything from row `y` down cleared."""
    y = round(y)
    if y >= im.height or im.getchannel("A").crop((0, max(0, y), im.width, im.height)).getbbox() is None:
        return im
    im = im.copy()
    im.paste((0, 0, 0, 0), (0, max(0, y), im.width, im.height))
    return im


# Bases that used to run out of the picture (2026-12-22). A ruler's water, snow, pit or tub was drawn past the canvas for
# the edge to crop; since rigs keep what lies past it, the unfinished ends showed as flat slabs with a cut-off corner.
# Here each listed layer thins away before its ends, and at its front edge, the way a card's floor fades into its
# backdrop (ART_METHOD section 4). layer name after its number: (left, right, bottom) in canvas px; the fade is that wide
# and finishes at the canvas's edge, or at the layer's own foot. 0 leaves a side alone.
#
# 2026-12-23: this never reached the game for most of them: figures_dense.py leaves a figure alone when its rest pose
# changed by more than WARN, and thinning a slab away changes it by more than that. And a slab thinned at its ends is
# still a slab. The ones redrawn since (shock_eel, storm_petrels, firstbreaker, thunder_whale, stilt_hall and others) end by
# themselves in the drawing (art/party/worlds/kit_foe3.js: water, vapour, a floor that breaks up) and are not listed. Do the
# same for the rest when they are redrawn; until then run them with --force to get the fade.
DISSOLVE = {   # water and pits only. A solid thing (a tub, a couch, a trunk, a throne, a mound, a body) keeps its own drawn
    # ends: the fights' ink outline hardens a fade, and theirs came out as ragged upright cuts (seen in the game, 2026-12-23)
    "last_prize": {"sea": (170, 170, 80)}, "fen_lurker": {"water": (120, 120, 40)},
}


def dissolve(im, name, spec, pl, pt, W, foot, seed):
    """`im` (a layer in the padded space) with its listed sides thinned away: a soft ramp whose edge wanders, broken up
    finely so it reads as spray, snow or dust and not as a gradient."""
    from scipy import ndimage
    side = next((v for k, v in spec.items() if name.split("_", 1)[-1] == k), None)
    if side is None:
        return im
    a = np.asarray(im, np.float32).copy()
    h, w = a.shape[:2]
    ys = np.nonzero(a[..., 3].max(1) > 8)[0]
    if not len(ys):
        return im
    foot = min(foot, ys[-1])
    r = np.random.default_rng(seed)
    n = lambda s: (lambda q: q / (np.abs(q).max() + 1e-6))(ndimage.gaussian_filter(r.standard_normal((h, w)).astype(np.float32), s))
    wander, fine = n(26) * 0.35 + n(9) * 0.2, n(1.6) * 0.22
    x, y = np.arange(w)[None, :] - pl, np.arange(h)[:, None]
    m = np.ones((h, w), np.float32)
    ramp = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    L_, R_, B_ = side
    for on, t in ((L_, (x - 4) / max(L_, 1)), (R_, (W - 4 - x) / max(R_, 1)), (B_, (foot - y) / max(B_, 1))):
        if on:
            t = np.broadcast_to(t, (h, w)).astype(np.float32)
            m *= ramp(t + (wander + fine) * np.clip(1.2 - t, 0, 1) * np.clip(t * 6, 0, 1))
    a[..., 3] *= m
    return Image.fromarray(a.round().astype(np.uint8), "RGBA")


def import_rig(key, src):
    global SRC_SS
    rig = json.load(open(os.path.join(src, "rig.json")))
    SRC_SS = float(rig.get("ss", 1))
    # relight passes (art/party/render_rig_lit.js): the layers are stored in flat colour with a shading map beside each
    lit = src.replace(os.sep + "rig" + os.sep, os.sep + "rig_lit" + os.sep)
    relit = all(os.path.isdir(os.path.join(lit, p)) for p in ("flat", "l", "r", "u", "d"))
    dst = os.path.join(ROOT, "assets", "art", "rigs_li", key)
    os.makedirs(dst, exist_ok=True)
    for f in glob.glob(os.path.join(dst, "*.webp")):
        os.remove(f)
    W, H = rig["canvas"]
    # the layer images may reach past the canvas (render_rig.js pad [left, top, right, bottom], Cole, 2026-12-09: no art
    # cut off by its box): worked in that padded space here, then every position is put back on the canvas's own
    # grid, so a part past the edge simply has a negative or overlong position
    pl, pt, pr, pb = rig.get("pad") or [0, 0, 0, 0]
    ox, oy = pl * RS, pt * RS
    # but not below the floor: what is drawn under the canvas's foot (a whale's body under the water, a shadow's far
    # rim) is meant to stay hidden, as the canvas edge hid it before; a figure standing below its canvas keeps down to its feet
    floor_y = pt + max(H, rig["ground"])
    floor = lambda im: _floor(im, floor_y * SRC_SS)
    spec = DISSOLVE.get(key)
    assert not spec or SRC_SS == 1, "the fades of DISSOLVE are measured on renders at 1x"
    thin = lambda im, name: dissolve(im, name, spec, pl, pt, W, floor_y, sum(map(ord, name))) if spec else im
    full = Image.new("RGBA", (round((W + pl + pr) * RS), round((H + pt + pb) * RS)))
    layers = []
    for L in rig["layers"]:
        im = thin(floor(Image.open(os.path.join(src, L["name"] + ".png")).convert("RGBA")), L["name"])
        shaded, spos = crop_scale(im)
        if shaded is None:
            continue
        full.alpha_composite(shaded, (round(spos[0]), round(spos[1])))   # the rest pose keeps the painted light
        part, pos, sm = shaded, spos, None
        if relit:
            flat = thin(floor(Image.open(os.path.join(lit, "flat", L["name"] + ".png")).convert("RGBA")), L["name"])
            bb = flat.getchannel("A").getbbox()
            if bb:
                box = (max(0, bb[0] - 2), max(0, bb[1] - 2), min(flat.width, bb[2] + 2), min(flat.height, bb[3] + 2))
                part, pos = crop_scale(flat)
                passes = {p: Image.open(os.path.join(lit, p, L["name"] + ".png")) for p in ("l", "r", "u", "d")}
                sm = shade_map(flat, passes, box).resize(part.size, Image.LANCZOS)
        part.save(os.path.join(dst, L["name"] + ".webp"), quality=Q, method=6)
        layers.append({"name": L["name"], "bone": L["bone"], "z": L["z"], "pos": pos, "size": [part.width, part.height], "_sm": sm, "_part": part})
    if relit:
        # the figure's roundness on top of each part's own shading (body_normals), read where each part lies at rest
        sil = Image.new("RGBA", full.size)
        for l in layers:
            sil.alpha_composite(l["_part"], (round(l["pos"][0]), round(l["pos"][1])))
        nx, ny = body_normals(np.asarray(sil.getchannel("A"), np.float32) / 255.0, round(H * RS))
        for l in layers:
            if l["_sm"] is None:
                continue
            x0, y0 = round(l["pos"][0]), round(l["pos"][1])
            w, h = l["_sm"].size
            pad = lambda a: np.pad(a, ((0, max(0, y0 + h - a.shape[0])), (0, max(0, x0 + w - a.shape[1]))))[y0:y0 + h, x0:x0 + w]
            a = np.asarray(l["_sm"], np.float32) / 255.0
            a[..., 0] = np.clip(a[..., 0] + 0.5 * BODY_K * pad(nx), 0, 1)
            a[..., 1] = np.clip(a[..., 1] + 0.5 * BODY_K * pad(ny), 0, 1)
            Image.fromarray((a * 255 + 0.5).astype(np.uint8), "RGB").save(os.path.join(dst, l["name"] + "_s.webp"), quality=Q, method=6)
    for l in layers:
        l.pop("_sm"), l.pop("_part")
        l["pos"] = [round(l["pos"][0] - ox, 2), round(l["pos"][1] - oy, 2)]
    # the rest pose: the canvas, grown to take in any ink past it; full_box is where it sits on the canvas's grid
    bb = full.getchannel("A").getbbox()
    cx0, cy0, cx1, cy1 = round(ox), round(oy), round(ox) + round(W * RS), round(oy) + round(H * RS)
    ub = (min(cx0, bb[0]), min(cy0, bb[1]), max(cx1, bb[2]), max(cy1, bb[3])) if bb else (cx0, cy0, cx1, cy1)
    full.crop(ub).save(os.path.join(dst, "full.webp"), quality=Q, method=6)
    full_box = [ub[0] - cx0, ub[1] - cy0, ub[2] - ub[0], ub[3] - ub[1]]
    bb = (bb[0] - cx0, bb[1] - cy0, bb[2] - cx0, bb[3] - cy0) if bb else None
    bones = {b: {"pivot": [round(v["pivot"][0] * RS, 2), round(v["pivot"][1] * RS, 2)], "parent": v["parent"]} for b, v in rig["bones"].items()}
    out = {"key": key, "source": os.path.relpath(src, os.path.dirname(os.path.dirname(src))), "scale": RS,
           "canvas": [round(W * RS), round(H * RS)], "ground": round(rig["ground"] * RS, 2), "flip": rig["flip"],
           "ink": list(bb) if bb else None, "full_box": full_box, "bones": bones, "layers": layers}
    if relit:
        out["relit"] = True   # flat layers with <layer>_s.webp shading maps: drawn through shaders/rig_lit.gdshader
    # the creature's motion hints (render_rig passes the figure's `anim`): hand bone, strike / raise bones, notes
    if rig.get("anim"):
        out["anim"] = rig["anim"]
    # swappable layer variants: the Elementalist's book and sign, one set per element
    if key.split("__")[0] == "elementalist":   # the base and its paths (hero_paths_A.js signs)
        out["variants"] = {}
        base_dir = src
        for el in ELEMENTS:
            vdir = f"{base_dir}_{el}"
            if not os.path.isdir(vdir):
                continue
            vpad = json.load(open(os.path.join(vdir, "rig.json"))).get("pad") or [0, 0, 0, 0]   # its own margin
            vox, voy = vpad[0] * RS, vpad[1] * RS
            vfloor = lambda im: _floor(im, (vpad[1] + max(H, rig["ground"])) * SRC_SS)
            vs = {}
            for L in rig["layers"]:
                a, b = os.path.join(base_dir, L["name"] + ".png"), os.path.join(vdir, L["name"] + ".png")
                if os.path.exists(b) and open(a, "rb").read() != open(b, "rb").read():
                    part, pos = crop_scale(vfloor(Image.open(b).convert("RGBA")))
                    if part is None:
                        continue
                    fn = f"{L['name']}__{el}"
                    vlit = lit + "_" + el   # the variant's own relight passes (render_rig_lit.js <module> elementalist_<el> signs)
                    if relit and os.path.isdir(os.path.join(vlit, "flat")):
                        flat = vfloor(Image.open(os.path.join(vlit, "flat", L["name"] + ".png")).convert("RGBA"))
                        bb = flat.getchannel("A").getbbox()
                        if bb:
                            box = (max(0, bb[0] - 2), max(0, bb[1] - 2), min(flat.width, bb[2] + 2), min(flat.height, bb[3] + 2))
                            part, pos = crop_scale(flat)
                            passes = {p: Image.open(os.path.join(vlit, p, L["name"] + ".png")) for p in ("l", "r", "u", "d")}
                            shade_map(flat, passes, box).resize(part.size, Image.LANCZOS).save(os.path.join(dst, fn + "_s.webp"), quality=Q, method=6)
                    part.save(os.path.join(dst, fn + ".webp"), quality=Q, method=6)
                    vs[L["name"]] = {"file": fn, "pos": [round(pos[0] - vox, 2), round(pos[1] - voy, 2)], "size": [part.width, part.height]}
            out["variants"][el] = vs
    os.makedirs(os.path.join(ROOT, "data", "rigs_li"), exist_ok=True)
    json.dump(out, open(os.path.join(ROOT, "data", "rigs_li", key + ".json"), "w"), indent=0)
    return len(layers)


def import_rooms(out):
    n = 0
    os.makedirs(os.path.join(ROOT, "data", "rooms"), exist_ok=True)
    for cam in sorted(glob.glob(os.path.join(out, "scenes", "battle", "*", "*.camera.json"))):
        room = os.path.basename(cam)[:-len(".camera.json")]
        d = os.path.dirname(cam)
        for layer in ("far", "mid", "fore"):
            im = Image.open(os.path.join(d, f"{room}_{layer}.png"))
            im.save(os.path.join(ROOT, "assets", "art", "rooms", f"{room}_{layer}.webp"), quality=Q, method=6)
        j = json.load(open(cam))
        j["world_dir"] = os.path.basename(d)
        json.dump(j, open(os.path.join(ROOT, "data", "rooms", room + ".json"), "w"), indent=1)
        n += 1
    return n


if __name__ == "__main__":
    out = sys.argv[1]
    only = None
    if "--only" in sys.argv:
        only = set(sys.argv[sys.argv.index("--only") + 1].split(","))
    if "--rigs-only" not in sys.argv:
        print("rooms", import_rooms(out))
    if "--rooms-only" not in sys.argv:
        m, missing = rig_map(out)
        print("rigs mapped", len(m), "enemies without art", missing)
        for k in sorted(m):
            if only and k not in only:
                continue
            print(k, import_rig(k, m[k]), flush=True)
            limb_dedupe.dedupe(k)   # limb art clipped into two bones' layers keeps one copy (tools/art/limb_dedupe.py)
