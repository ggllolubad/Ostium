"""Bakes the rebuilt abbey interiors for the game (Cole, 2026-12-05: the new interiors in the abbey, replacing the old
grim rooms). For each room its ink script (art/abbey_mock/interior*.js, built on room.js) draws the view at rest twice:
the picture, and a mask with the keeper flat magenta over black (whatever stands in front of them cuts it). Both are
drawn 1.2x the stage on every side (1920 x 1200 round the 1600 x 1000 middle) so the room fills a wider window and can
drift a little with the mouse.
    python3 art/abbey_mock/room_bake.py [room ...]        (no rooms: all eight and the church)
Writes assets/art/hub/rooms/<room>/: room.webp, hover/keeper_outline.png (the keeper's lit rim, shown on hover), and
room.json (the keeper's click polygon in stage px, their label; scripts/hub.gd show_room reads it).
"""
import json, os, subprocess, sys, tempfile, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
PARTY = os.path.join(HERE, "..", "party")
OUT = os.path.join(ROOT, "assets/art/hub/rooms")
OLD = os.path.join(ROOT, "assets/art/hub/int")
SCALE = 1.2
PIC = 2          # the picture's resolution over the stage's (shown at 1 / PIC)
SCRIPT = {"almonry": "interior.js", "smithy": "interior_smithy.js", "cellarium": "interior_cellarium.js", "infirmarium": "interior_infirmarium.js",
          "guesthouse": "interior_guesthouse.js", "scriptorium": "interior_scriptorium.js", "sacristy": "interior_sacristy.js", "chapter": "interior_chapter.js", "church": "interior_church.js"}


def render(room, mode, work, tag="keeper", scale=1, keeper=""):
    d = os.path.join(work, mode + "_" + tag + "_" + keeper)
    os.makedirs(d, exist_ok=True)
    env = dict(os.environ, ROOM_MODE=mode, ROOM_SCALE=str(SCALE), ROOM_MASK_TAG=tag, ROOM_KEEPER=keeper)
    subprocess.run(["node", os.path.join(HERE, SCRIPT[room]), d, "0", "0"], check=True, env=env, cwd=HERE, stdout=subprocess.DEVNULL)
    svg = glob.glob(os.path.join(d, "*.svg"))[0]
    png = svg[:-4] + ".png"
    subprocess.run(["node", "scenes/render.js", svg, png, str(scale)], check=True, cwd=PARTY, stdout=subprocess.DEVNULL)
    return Image.open(png).convert("RGB")


def placement(work, mode="still", tag="keeper", keeper=""):
    f = glob.glob(os.path.join(work, mode + "_" + tag + "_" + keeper, "*.keeper.json"))
    return json.load(open(f[0])) if f else {}


# each room's keeper as a live rig in the game (Cole, 2026-12-06: the keepers animated in their rooms):
# tools/art/import_keepers.py imports these from art/party/out/rig/worlds/keepers_yard_<name>
LIVE = {"almonry": "fenn_counter", "smithy": "hild_room", "cellarium": "godric_room", "infirmarium": "wenna_room", "guesthouse": "hosteller_room",
        "scriptorium": "lucan_room", "sacristy": "ide_room", "chapter": "aldric_room"}


def live_keeper(room, work, pic, visible, d):
    """The room without its keeper (the game draws the keeper live over it), what stands in front of the keeper (the
    picture where the keeper is hidden, laid back over the live figure), and the room's washes over the keeper as a
    multiplier (the keeper drawn flat white). All at the picture's 2x; boxes in stage px."""
    pl = placement(work, "still", "keeper", "")
    if not pl.get("box"):
        return None
    bare = render(room, "still", work, scale=PIC, keeper="hide")
    white = np.asarray(render(room, "still", work, scale=PIC, keeper="white"), np.float32)
    bare.save(os.path.join(d, "room.webp"), quality=94, method=6)
    W, H = pic.size
    ox, oy = (W / PIC - 1600) / 2, (H / PIC - 1000) / 2
    x, y, w, h = pl["box"]
    # the figure's silhouette where the picture drew it
    chk = Image.open(os.path.join(HERE, "..", "party", "out", "rig", "worlds", "keepers_yard_" + LIVE[room], "check.png")).convert("RGBA")
    if pl.get("flip"):
        chk = chk.transpose(Image.FLIP_LEFT_RIGHT)
    A = Image.new("L", (W, H), 0)
    A.paste(chk.getchannel("A").resize((max(1, round(w * PIC)), max(1, round(h * PIC))), Image.LANCZOS), (round((x + ox) * PIC), round((y + oy) * PIC)))
    A = np.asarray(A, np.float32) / 255
    V = np.asarray(Image.fromarray((visible * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32) / 255
    hid = np.clip(A - V, 0, 1)
    hid = (np.asarray(Image.fromarray((hid * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)), np.float32) / 255) * (A > 0.02)
    bx0, by0 = max(0, int((x + ox) * PIC) - 8), max(0, int((y + oy) * PIC) - 8)
    bx1, by1 = min(W, int((x + w + ox) * PIC) + 8), min(H, int((y + h + oy) * PIC) + 8)
    front = np.dstack([np.asarray(pic), (hid * 255).astype(np.uint8)])[by0:by1, bx0:bx1]
    Image.fromarray(front, "RGBA").save(os.path.join(d, "front.webp"), quality=94, method=6, lossless=False)
    # the washes: the white keeper's value where the keeper is, spread smoothly round it for limbs that move out
    Wm = white[by0:by1, bx0:bx1] / 255.0
    Am = A[by0:by1, bx0:bx1][..., None]
    num = np.stack([np.asarray(Image.fromarray(((Wm[..., c] * Am[..., 0]) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(12)), np.float32) for c in range(3)], -1)
    den = np.asarray(Image.fromarray((Am[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(12)), np.float32)[..., None]
    M = np.where(Am > 0.5, Wm, num / np.maximum(den, 1.0))
    M = np.where(den < 3, np.median(Wm[Am[..., 0] > 0.5], 0) if (Am > 0.5).any() else 1.0, M)
    Image.fromarray(np.clip(M * 255, 0, 255).astype(np.uint8)).save(os.path.join(d, "mult.png"), optimize=True)
    box = [round(bx0 / PIC - ox, 2), round(by0 / PIC - oy, 2), round((bx1 - bx0) / PIC, 2), round((by1 - by0) / PIC, 2)]
    out = {"rig": "ky_" + LIVE[room], "box": [round(x, 2), round(y, 2), round(w, 2), round(h, 2)], "flip": bool(pl.get("flip")), "front": box, "mult": box}
    if pl.get("lamps"):
        out["lamps"] = pl["lamps"]   # the room's lights as the keeper sees them (room.js), for the relit keeper
    return out


def hull(pts):
    """Convex hull (monotone chain) of integer points."""
    pts = sorted(set(map(tuple, pts)))
    if len(pts) < 3:
        return pts
    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, hi = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(hi) >= 2 and cross(hi[-2], hi[-1], p) <= 0:
            hi.pop()
        hi.append(p)
    return lo[:-1] + hi[:-1]


def outline(mask):
    """The keeper's rim as the old rooms drew it: a warm white line just outside the silhouette with a soft glow."""
    m = Image.fromarray((mask * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))   # closed: no specks where the picture is thin
    mask = np.asarray(m, np.float32) / 255
    grown = np.asarray(m.filter(ImageFilter.MaxFilter(7)), np.float32) / 255
    line = np.clip(grown - mask, 0, 1)
    halo = np.asarray(Image.fromarray((line * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)), np.float32) / 255
    a = np.clip(np.maximum(line, halo * 1.4), 0, 1)
    rgba = np.zeros(mask.shape + (4,), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 255, 236, 200
    rgba[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(rgba)


def magenta(img):
    """The mask's magenta however the room's washes darkened it (the chapter's haze lies over Aldric)."""
    msk = np.asarray(img, np.int16)
    r, g, bl = msk[..., 0], msk[..., 1], msk[..., 2]
    return ((r - g > 45) & (bl - g > 45) & (np.abs(r - bl) < 0.5 * np.maximum(r, bl))).astype(np.float32)


def bake(room):
    if room == "church":
        return bake_church()
    work = tempfile.mkdtemp(prefix="room_" + room + "_")
    # the picture at 2x (Cole, 2026-12-06: soft at 2560 x 1440; the game shows it at half size), the masks at 1x
    pic = render(room, "still", work, scale=PIC)
    keeper = magenta(render(room, "mask", work))
    H, W = keeper.shape
    ox, oy = (W - 1600) / 2, (H - 1000) / 2
    d = os.path.join(OUT, room)
    os.makedirs(os.path.join(d, "hover"), exist_ok=True)
    pic.save(os.path.join(d, "room.webp"), quality=94, method=6)
    live = live_keeper(room, work, pic, keeper, d) if room in LIVE else None
    outline(keeper).save(os.path.join(d, "hover", "keeper_outline.png"), optimize=True)
    ys, xs = np.nonzero(keeper[::2, ::2])
    poly = [[round(x * 2 - ox, 1), round(y * 2 - oy, 1)] for x, y in hull(np.stack([xs, ys], 1).tolist())]
    old = json.load(open(os.path.join(OLD, room, "room.json")))
    who = old["hotspots"]["keeper"]["label"]
    work_label = old["hotspots"][old["panel"]]["label"]
    J = {"room": room, "still": "room.webp", "size": [W, H], "pic_scale": PIC,
         "hotspots": {"keeper": {"label": "%s  ·  %s" % (who, work_label), "poly": poly}},
         "panel": "keeper"}
    if live:
        J["live"] = live
    json.dump(J, open(os.path.join(d, "room.json"), "w"), indent=1)
    print("baked", room, W, "x", H, "keeper px", int(keeper.sum()))


def bake_church():
    """The church (Cole, 2026-12-05: the screen the door to a world is chosen on): the picture, and for each world's door
    and the crypt's its own mask, from which its click polygon, its hover rim and its filled shape (a sealed door is
    darkened with it), each cut to its own box so fifteen of them stay small (scripts/run_ui.gd show_hub)."""
    work = tempfile.mkdtemp(prefix="room_church_")
    pic = render("church", "still", work, scale=PIC)
    W, H = pic.size[0] // PIC, pic.size[1] // PIC
    ox, oy = (W - 1600) / 2, (H - 1000) / 2
    d = os.path.join(OUT, "church")
    for sub in ("hover", "fill"):
        os.makedirs(os.path.join(d, sub), exist_ok=True)
    # the doorways cut open: the picture is transparent where each world's vista shows through from behind
    opens = magenta(render("church", "mask", work, "opens"))
    soft = np.asarray(Image.fromarray((opens * 255).astype(np.uint8)).resize(pic.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(0.8 * PIC)), np.float32) / 255
    rgba = np.dstack([np.asarray(pic), ((1 - soft) * 255).astype(np.uint8)])
    Image.fromarray(rgba, "RGBA").save(os.path.join(d, "room.webp"), quality=94, method=6)
    story = json.load(open(os.path.join(ROOT, "data/story.json")))["order"]
    spots = {}
    for tag in ["door_" + w for w in story] + ["crypt"]:
        m = magenta(render("church", "mask", work, tag))
        if m.sum() < 50:
            print("  no", tag)
            continue
        if tag != "crypt":
            # a door is an arch: its shape is its outline's hull (the leaf standing in the doorway cut a notch in it)
            ys, xs = np.nonzero(m)
            hm = Image.new("L", (W, H), 0)
            ImageDraw.Draw(hm).polygon([tuple(p) for p in hull(np.stack([xs, ys], 1).tolist())], fill=255)
            m = np.asarray(hm, np.float32) / 255
        ys, xs = np.nonzero(m)
        x0, y0, x1, y1 = max(0, xs.min() - 14), max(0, ys.min() - 14), min(W, xs.max() + 15), min(H, ys.max() + 15)
        outline(m).crop((x0, y0, x1, y1)).save(os.path.join(d, "hover", tag + ".png"), optimize=True)
        fill = np.zeros(m.shape + (4,), np.uint8)
        fill[..., 3] = (np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))).astype(np.uint8)
        Image.fromarray(fill).crop((x0, y0, x1, y1)).save(os.path.join(d, "fill", tag + ".png"), optimize=True)
        sy, sx = np.nonzero(m[::2, ::2])
        poly = [[round(x * 2 - ox, 1), round(y * 2 - oy, 1)] for x, y in hull(np.stack([sx, sy], 1).tolist())]
        spots[tag] = {"poly": poly, "at": [float(x0 - ox), float(y0 - oy)], "size": [int(x1 - x0), int(y1 - y0)]}
        oy_, ox_ = np.nonzero(opens[y0:y1, x0:x1] * m[y0:y1, x0:x1] if tag != "crypt" else np.zeros((1, 1)))
        if len(ox_):   # the doorway's box, for the vista behind it
            spots[tag]["open"] = [float(x0 + ox_.min() - ox - 1), float(y0 + oy_.min() - oy - 1), int(ox_.max() - ox_.min() + 3), int(oy_.max() - oy_.min() + 3)]
        print("  ", tag, int(m.sum()))
    json.dump({"room": "church", "still": "room.webp", "size": [W, H], "pic_scale": PIC, "spots": spots}, open(os.path.join(d, "room.json"), "w"), indent=1)
    print("baked church", W, "x", H, len(spots), "spots")


if __name__ == "__main__":
    for r in sys.argv[1:] or list(SCRIPT):
        bake(r)
