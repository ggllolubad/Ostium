"""The itch page's banner: the card vortex round the abbey door, painted anew over the abbey as it is now (2026-12-23).
    python3 art/cover/hand2/banner.py <cards dir from cards.py> <out dir>            # gold, the one for the itch page (Cole, 2026-12-24)
    PALETTE=night python3 art/cover/hand2/banner.py <cards> <out>                   # the blue and violet one
Built like the place is, back to front: the night sky and the whirl; the rulers, giants in it, standing up behind the roofs; the abbey's yard with its
church (assets/art/hub/ring, the game's own panorama), the great door open and blazing; the nine callings on the grass either side of the path, each in a
key of its own motions; the deck pouring out of the door and round the church. Light: the door's gold on everything that faces it, the sky's blue behind."""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../..")); sys.path[:0] = [os.path.join(HERE, "../paint"), HERE]
import pose as PO
from scene import blur
W, H = 3000, 1000; Z = 1.13; Y0 = 78; CX = 1500; DOOR = (1512, 742); HUB = os.path.join(ROOT, "assets/art/hub/ring/yard");  GOLD = (255, 214, 140); 
PAL = {  # the storm: ramp from its heart outward, the bands of cloud, their dark and bright ink, stars; the light it throws from behind; what the rulers sink into; how it stains the abbey
    "gold": dict(ramp=[[255, 236, 190], [236, 190, 112], [170, 122, 66], [98, 68, 40], [48, 33, 21], [20, 13, 9]], bands=[(255, 238, 200), (240, 196, 122), (190, 136, 74), (140, 98, 56), (92, 64, 40)], ink=(20, 11, 6, 150), lit=(255, 232, 184, 120), stars=((255, 232, 190), 200), sky=(255, 208, 138), haze=(104, 74, 44), stain=(1.2, 0.95, 0.66), wash=0.72, night=(30, 19, 10)),
    "night": dict(ramp=[[120, 196, 255], [58, 92, 214], [70, 42, 160], [34, 20, 86], [10, 9, 34], [6, 6, 22]], bands=[(176, 226, 255), (96, 168, 255), (120, 84, 226), (150, 64, 196), (58, 38, 130)], ink=(8, 8, 26, 150), lit=(190, 220, 255, 120), stars=((226, 238, 255), 520), sky=(118, 150, 255), haze=(46, 52, 128), stain=(1.0, 0.98, 1.06), wash=0.0, night=(10, 12, 40)),
}[os.environ.get("PALETTE", "gold")]; SKY = PAL["sky"]
SIZES = [(1280, 427), (2560, 853), (1920, 640), (960, 320)]


def yard():
    """The panorama round the church at the banner's size, and where its buildings are."""
    m = json.load(open(HUB + ".json")); pad = m["split"]["pad"]; im = np.concatenate([np.asarray(Image.open(f"{HUB}_{i}.webp").convert("RGB"))[:, pad:-pad] for i in (0, 1)], 1); k = m["fl"] / 760; PW = im.shape[1]
    c0 = m["buildings"]["church"]["az"] / (2 * np.pi) * PW + 6 * k; w = W / Z * k; cols = np.arange(int(c0 - w / 2), int(c0 + w / 2)) % PW; y0, y1 = int(Y0 * k), int((Y0 + H / Z) * k); a = Image.fromarray(im[y0:y1, cols]).resize((W, H), Image.LANCZOS)
    q = np.asarray(Image.open(HUB + "_mask.png").convert("RGB")).max(2); f = q.shape[1] / PW; mk = Image.fromarray(np.where(q[int(y0 * f):int(y1 * f)][:, (cols * f).astype(int) % q.shape[1]] > 20, 255, 0).astype(np.uint8)).resize((W, H), Image.BICUBIC); return a, mk

def figure(key, clip=None, i=1, amp=1.0, h=500, flip=False, rot=0, extra=None):
    """A figure of the game (assets/art/rigs_li) in a key of one of its own clips; its foot point."""
    d = os.path.join(ROOT, "assets/art/rigs_li", key); j = json.load(open(os.path.join(ROOT, f"data/rigs_li/{key}.json"))); B = j["bones"]; ini = Image.open(f"{d}/{j['layers'][0]['name']}.webp"); f = ini.width / j["layers"][0]["size"][0]; hero = os.path.exists(os.path.join(ROOT, f"data/motions/hero_{key}.json"))
    k = PO.motion_key(("hero_" if hero else "foe_") + key, clip, i=i, amp=amp) if clip else {"b": {}, "s": {}, "lean": 0}; r = dict(k["b"])
    for n, v in (extra or {}).items(): r[n] = r.get(n, 0) + v
    cw, ch = j["canvas"]; pad = int(max(cw, ch) * f * 0.4); cv = Image.new("RGBA", (int(cw * f) + 2 * pad, int(ch * f) + 2 * pad))
    def chain(b):
        c = []
        while b and b in B: c.append(b); b = B[b]["parent"]
        return c
    for L in j["layers"]:
        im = Image.open(f"{d}/{L['name']}.webp").convert("RGBA"); a, tx, ty, ca, sa = 0.0, 0.0, 0.0, 1.0, 0.0   # out = R(a) p + t, built from the bone up to the root
        for b in chain(L["bone"]):
            px, py = B[b]["pivot"][0] * f, B[b]["pivot"][1] * f; t = math.radians(r.get(b, 0)); s = k["s"].get(b, [0, 0]); c, n = math.cos(t), math.sin(t); tx, ty = c * (tx - px) - n * (ty - py) + px + s[0] * f, n * (tx - px) + c * (ty - py) + py + s[1] * f; a += t
        ca, sa = math.cos(a), math.sin(a); x0, y0 = L["pos"][0] * f, L["pos"][1] * f; z = L["size"][0] * f / im.width; tx += pad; ty += pad
        # in = (R(-a)(out - t) - pos) / z
        big = im.transform(cv.size, Image.AFFINE, (ca / z, sa / z, (-ca * tx - sa * ty - x0) / z, -sa / z, ca / z, (sa * tx - ca * ty - y0) / z), resample=Image.BICUBIC); cv.alpha_composite(big)
    g = (cw / 2 * f + pad, j["ground"] * f + pad)
    if rot: cv = cv.rotate(-rot, resample=Image.BICUBIC, center=g)
    z = h / (j["ink"][3] - j["ink"][1]) / f; cv = cv.resize((round(cv.width * z), round(cv.height * z)), Image.LANCZOS); g = (g[0] * z, g[1] * z)
    if flip: cv = cv.transpose(Image.FLIP_LEFT_RIGHT); g = (cv.width - g[0], g[1])
    bb = cv.getbbox(); return cv.crop(bb), (g[0] - bb[0], g[1] - bb[1])

def edge(a, dx, dy, w):
    """The side of a silhouette that looks toward (dx, dy)."""
    p = np.pad(a, w); s = np.roll(np.roll(p, round(-dy * w), 0), round(-dx * w), 1)[w:-w, w:-w]; e = np.clip(a - s, 0, 1); return np.asarray(Image.fromarray((e * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))).astype(np.float32) / 255

def lay(base, fig, foot, at, dim=1.0, tint=None, tk=0.0, gold=1.0, blue=0.8, w=5, floor=True, mask=None):
    x, y = round(at[0] - foot[0]), round(at[1] - foot[1]); a = np.asarray(fig).astype(np.float32); al = a[..., 3] / 255; rgb = a[..., :3] * dim
    if tint is not None: rgb = rgb * (1 - tk) + np.array(tint, np.float32) * tk
    d = np.array([DOOR[0] - (x + fig.width / 2), DOOR[1] - (y + fig.height / 2)]); d /= np.hypot(*d) + 1e-6
    yy, xx = np.mgrid[0:fig.height, 0:fig.width]; near = 1 / (1 + ((x + xx - DOOR[0]) / 620.0) ** 2 + ((y + yy - DOOR[1]) / 420.0) ** 2)
    rgb = rgb * (0.74 + 0.62 * gold * near[..., None] * np.array([1.0, 0.84, 0.55])) + edge(al, d[0], d[1], w)[..., None] * np.array(GOLD, np.float32) * gold * (0.12 + 0.75 * near[..., None]) + edge(al, -d[0] * 0.7, -0.7, w)[..., None] * np.array(SKY, np.float32) * blue
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a[..., 3]]).astype(np.uint8))
    if floor:   # what it throws on the grass: a long soft shade away from the door
        s = fig.getchannel("A").resize((fig.width, max(8, fig.height // 5))).transpose(Image.FLIP_TOP_BOTTOM); q = Image.new("L", (fig.width + 200, s.height + 80)); q.paste(s, (100, 20)); k = -d[0] * 1.1; q = q.transform(q.size, Image.AFFINE, (1, -k, k * 20, 0, 1, 0)).filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * 0.62)); o = Image.new("RGBA", q.size, (4, 6, 14, 0)); o.putalpha(q); paste(base, o, (x - 100, round(at[1]) - 30))
    if mask is not None: m = Image.new("L", fig.size); m.paste(mask.crop((max(0, x), max(0, y), min(W, x + fig.width), min(H, y + fig.height))), (max(0, -x), max(0, -y))); im.putalpha(ImageChops.multiply(im.getchannel("A"), m))
    paste(base, im, (x, y))

def paste(base, im, at):
    l, t = max(0, -at[0]), max(0, -at[1])
    if l < im.width and t < im.height: base.alpha_composite(im.crop((l, t, im.width, im.height)), (max(0, at[0]), max(0, at[1]))) if at[0] < base.width and at[1] < base.height else None

def card(base, p, c, h, rot, smear=0, dof=0, dim=1.0, glow=0.6):
    im = Image.open(p).convert("RGBA"); k = 252 / 332; z = h / k / im.height; im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS); a = np.asarray(im).astype(np.float32); r = np.hypot((c[0] - DOOR[0]) / 900, (c[1] - DOOR[1]) / 520); a[..., :3] = a[..., :3] * dim * np.array([1.06, 1.0, 0.9]) if r < 1.3 else a[..., :3] * dim * np.array([0.98, 0.97, 0.98]); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    im = im.rotate(-rot, resample=Image.BICUBIC, expand=True)
    if dof: im = im.filter(ImageFilter.GaussianBlur(dof))
    at = (round(c[0] - im.width / 2), round(c[1] - im.height / 2)); sol = im.getchannel("A").point(lambda v: 255 if v > 170 else 0)
    if glow and not dof: q = Image.new("L", (im.width + 80, im.height + 80)); q.paste(sol, (40, 40)); q = q.filter(ImageFilter.GaussianBlur(14)); o = Image.new("RGBA", q.size, (255, 190, 96, 0)); o.putalpha(q.point(lambda v: int(v * glow))); paste(base, o, (at[0] - 40, at[1] - 40))
    if smear:   # the track it leaves, along the whirl
        d = np.array([-(c[1] - DOOR[1]) * 2.0, (c[0] - DOOR[0]) * 0.5]); d /= np.hypot(*d) + 1e-6
        for j in range(7, 0, -1): g = im.copy(); g.putalpha(im.getchannel("A").point(lambda v, j=j: int(v * 0.085 * (8 - j) / 7))); paste(base, g, (round(at[0] - d[0] * smear * j / 7), round(at[1] - d[1] * smear * j / 7)))
    paste(base, im, at)

def screen(b, add): a = np.asarray(b)[..., :3].astype(np.float32); return Image.fromarray((255 - (255 - a) * (255 - np.clip(add, 0, 255)) / 255).astype(np.uint8)).convert("RGBA")

def whirl():
    """The storm: bands of cloud and light wound round the door, inked like the rest."""
    R = np.random.default_rng(12); yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32) * 4; d = np.hypot((xx - CX) / 1700, (yy - 420) / 760); ramp = np.array(PAL['ramp'], np.float32); t = np.clip(d * 4.2, 0, 4.999); i = t.astype(int); f = (t - i)[..., None]
    im = Image.fromarray((ramp[i] * (1 - f) + ramp[np.minimum(i + 1, 5)] * f).astype(np.uint8)).resize((W, H), Image.BICUBIC).convert("RGBA"); cols = PAL['bands']
    soft = Image.new("RGBA", (W, H)); hard = Image.new("RGBA", (W, H)); ds, dh = ImageDraw.Draw(soft), ImageDraw.Draw(hard)
    def arc(r, a0, l, n=36): return [(CX + math.cos(a0 + l * j / n) * r * (1 - 0.16 * j / n) * 2.05, 430 + math.sin(a0 + l * j / n) * r * (1 - 0.16 * j / n) * 0.94) for j in range(n + 1)]
    for _ in range(330):
        r = 150 + R.random() ** 0.8 * 760; p = arc(r, R.random() * 6.283, 0.35 + R.random()); k = min(0.999, r / 900); c = np.array(cols[min(4, int(k * 5 + R.uniform(-0.8, 0.8)))] if k > 0.05 else cols[0]); dark = R.random() < 0.42; c = c * 0.28 if dark else c * R.uniform(0.7, 1.1); w0 = R.uniform(5, 34) * (0.4 + k)
        for j in range(len(p) - 1): ds.line([p[j], p[j + 1]], fill=tuple(int(min(255, max(0, v))) for v in c) + (int(R.uniform(100, 190)),), width=max(1, int(w0 * math.sin(math.pi * (j + 0.7) / len(p)))))
    for _ in range(210):
        p = arc(170 + R.random() * 740, R.random() * 6.283, 0.12 + R.random() * 0.4, 18); q = R.random(); c = PAL['ink'] if q < 0.6 else PAL['lit']
        for j in range(len(p) - 1): dh.line([p[j], p[j + 1]], fill=c, width=max(1, int(4 * math.sin(math.pi * (j + 0.7) / len(p)))))
    im.alpha_composite(soft.filter(ImageFilter.GaussianBlur(3.2))); im.alpha_composite(hard.filter(ImageFilter.GaussianBlur(0.7))); d = ImageDraw.Draw(im, "RGBA")
    for _ in range(PAL['stars'][1]): x, y, r = R.uniform(0, W), R.uniform(0, 640), R.choice([0.8, 1.2, 1.8], p=[0.6, 0.3, 0.1]); d.ellipse([x - r, y - r, x + r, y + r], fill=PAL['stars'][0] + (int(R.uniform(60, 220)),))
    return im

RULERS = [("barrow_king", "sweep", 1, 0.6, (330, 770), 760, True), ("shattered_god", "shatter", 1, 0.5, (850, 690), 660, True), ("anvil_titan", "full_blow", 1, 0.9, (2110, 860), 900, False), ("drowned_king", None, 0, 1, (2850, 800), 960, False)]
HEROES = [  # back rank first: key, clip, key frame, amp, foot, height, flip
    ("elementalist", "invoke", 0, 1.0, (960, 900), 430, False), ("vessel", "spread", 1, 1.0, (2055, 900), 430, True), ("hexweaver", "raise_poppet", 1, 1.0, (690, 925), 440, False), ("oracle", "omen", 1, 1.0, (2500, 925), 450, True),
    ("pursuivant", "shoot", 0, 1.0, (2790, 966), 550, True), ("alchemist", "throw", 1, 1.0, (350, 966), 540, False), ("billman", None, 0, 1.0, (2290, 968), 560, True), ("duelist", "en_garde", 1, 1.0, (1830, 968), 525, True), ("bulwark", "door_bash", 1, 1.0, (1170, 966), 540, False)]
# the deck: a stream out of the door, opening as it climbs round the church
FAR = [("du_shatter_point", 1545, 672, 34, 20), ("bw_cinder_wall", 1588, 640, 44, -30), ("bm_shell_breaker", 1640, 598, 56, 26), ("bw_hunker", 1452, 650, 40, -24), ("bw_cold_iron", 1402, 612, 52, 34), ("bw_vengeance", 640, 420, 74, 52), ("bw_stand_fast", 560, 90, 80, -30), ("bm_their_fight_is_mine", 2420, 60, 82, 28), ("bw_cold_iron", 1120, 60, 74, 30), ("bm_crack_the_shell", 1960, 60, 80, -16)]
MID = [("du_arc_cut", 1352, 556, 74, -22), ("bw_stand_fast", 1700, 540, 80, -20), ("bm_crack_the_shell", 860, 110, 146, -22), ("du_the_endless_measure", 1310, 74, 132, 14), ("bw_cold_iron", 1730, 80, 138, -18), ("bw_cinder_wall", 2120, 128, 150, 22), ("bw_the_door_does_not_fall", 505, 560, 150, 30), ("bm_shell_breaker", 90, 350, 160, -34), ("bw_vengeance", 2925, 520, 150, 30)]
NEAR = [("bw_hunker", 640, 300, 204, 20), ("bm_hauled_to_judgement", 2262, 338, 184, 12), ("du_arc_cut", 2460, 300, 176, -18)]
FLUNG = [("bm_hauled_to_judgement", 130, 60, 330, -28), ("bw_hunker", 2890, 50, 330, 30), ("du_the_endless_measure", 60, 960, 330, 20), ("bw_vengeance", 2960, 970, 330, -18)]

def main(cards, out):
    os.makedirs(out, exist_ok=True); C = lambda k: os.path.join(cards, k + ".png"); base = whirl(); y, bl = yard(); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # the rulers, in the storm behind the roofs: they sink into it toward their feet
    for key, clip, i, amp, at, h, flip in RULERS:
        f, g = figure(key, clip, i, amp, h, flip); a = np.asarray(f).copy(); r = np.arange(f.height) + at[1] - g[1]; a[..., 3] = (a[..., 3] * np.clip((620 - r) / 190, 0, 1)[:, None]).astype(np.uint8); lay(base, Image.fromarray(a), g, at, 0.95, PAL['haze'], 0.3, 0.5, 0.7, 5, floor=False)
    for c, x, q, h, r in FAR[5:]: card(base, C(c), (x, q), h, r, smear=h * 0.8, dim=0.8, glow=0.25)
    # the abbey in front of them: all that is not open sky. Between the buildings its own sky and clouds give way to the storm above the wall
    a = np.asarray(y).astype(np.float32); m = np.asarray(bl).astype(np.float32) / 255; wall = 560 + 10 * np.sin(xx / 90); dark = np.clip((yy - wall + 26) / 52, 0, 1); lum = a.mean(2); own = np.maximum(m, dark); own = np.asarray(Image.fromarray((own * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    d = np.hypot((xx - DOOR[0]) / 900, (yy - DOOR[1]) / 420); k = 0.62 + 0.6 * np.exp(-d ** 1.5); a = (a * (1 - PAL['wash']) + lum[..., None] * PAL['wash']) * np.array(PAL['stain']) * k[..., None] + np.array(PAL['night']) * (1 - np.clip(k, 0, 1))[..., None]; o = Image.fromarray(np.dstack([np.clip(a, 0, 255), own * 255]).astype(np.uint8)); base.alpha_composite(o)
    # the great door: open on a light with no source
    L = Image.new("L", (W, H)); dr = ImageDraw.Draw(L); hw = 40; dr.polygon([(DOOR[0] - hw, 802), (DOOR[0] - hw, 712), (DOOR[0] - hw * 0.8, 688), (DOOR[0] - hw * 0.4, 668), (DOOR[0], 654), (DOOR[0] + hw * 0.4, 668), (DOOR[0] + hw * 0.8, 688), (DOOR[0] + hw, 712), (DOOR[0] + hw, 802)], fill=255); g = np.zeros((H, W, 3), np.float32)
    for r, c, q in [(1.5, (255, 246, 222), 1.0), (16, (255, 214, 130), 0.9), (60, (255, 176, 80), 1.5), (190, (240, 140, 60), 2.6)]: g += np.asarray(blur(L, r)).astype(np.float32)[..., None] / 255 * np.array(c, np.float32) * q
    P = Image.new("L", (W, H)); ImageDraw.Draw(P).polygon([(DOOR[0] - 34, 800), (DOOR[0] + 34, 800), (DOOR[0] + 300, H), (DOOR[0] - 300, H)], fill=150); g += np.asarray(blur(P, 26)).astype(np.float32)[..., None] / 255 * np.array([255, 190, 100], np.float32) * np.clip(1.1 - (yy - 800) / 260, 0, 1)[..., None] * 0.8; base = screen(base, g)
    R = np.random.default_rng(4); ray = Image.new("L", (W, H)); dr = ImageDraw.Draw(ray)
    for _ in range(46): t = R.uniform(0, 6.283); w = R.uniform(0.006, 0.03); l = R.uniform(500, 1500); dr.polygon([DOOR, (DOOR[0] + math.cos(t - w) * l, DOOR[1] + math.sin(t - w) * l), (DOOR[0] + math.cos(t + w) * l, DOOR[1] + math.sin(t + w) * l)], fill=int(R.uniform(24, 60)))
    base = screen(base, np.asarray(ray.filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255 * np.array([255, 226, 160], np.float32) * np.exp(-np.hypot(xx - DOOR[0], yy - DOOR[1]) / 620)[..., None] * 1.3)
    for c, x, q, h, r in FAR[:5]: card(base, C(c), (x, q), h, r, smear=h, dim=1.1, glow=0.5)
    for c, x, q, h, r in MID: card(base, C(c), (x, q), h, r, smear=h * 0.7, dim=0.9, glow=0.4)
    for c, x, q, h, r in NEAR: card(base, C(c), (x, q), h, r, smear=h * 0.6, glow=0.7)
    d = Image.new("RGBA", (W, H)); dr = ImageDraw.Draw(d)
    for _ in range(230):
        t, r = R.uniform(0, 6.283), R.uniform(80, 1500); x, q = DOOR[0] + math.cos(t) * r * 1.5, DOOR[1] - 120 + math.sin(t) * r * 0.55; u = np.array([-math.sin(t) * 1.5, math.cos(t) * 0.55]); u /= np.hypot(*u); l = R.uniform(8, 30); abs(x - DOOR[0]) < 90 and 620 < q < 830 or dr.line([(x, q), (x - u[0] * l, q - u[1] * l)], fill=((255, 210, 130) if R.random() < 0.7 else PAL['stars'][0]) + (int(R.uniform(110, 220)),), width=int(R.integers(2, 5)))
    base.alpha_composite(d.filter(ImageFilter.GaussianBlur(0.8)))
    for key, clip, i, amp, at, h, flip in HEROES: f, g = figure(key, clip, i, amp, h, flip); lay(base, f, g, at, 1.0, w=3, blue=0.42)
    for c, x, q, h, r in FLUNG: card(base, C(c), (x, q), h, r, dof=7, dim=0.8)
    v = np.hypot((xx - W / 2) / (W * 0.6), (yy - H * 0.46) / (H * 0.78)); bare = Image.fromarray(np.clip(np.asarray(base)[..., :3] * (1 - 0.6 * np.clip(v - 0.5, 0, 1) ** 1.2)[..., None], 0, 255).astype(np.uint8))
    # the title, as on the cover: bone, blood-red outline, black edge
    f = ImageFont.truetype(os.path.join(ROOT, "assets/fonts/UnifrakturMaguntia-Book.ttf"), 330); S = bare.convert("RGBA"); at = (W / 2, 330); sh = Image.new("RGBA", (W, H)); ImageDraw.Draw(sh).text((at[0] + 5, at[1] + 12), "Ostium", font=f, fill=(0, 0, 0, 255), anchor="mm", stroke_width=26, stroke_fill=(0, 0, 0, 255)); s2 = blur(sh, 22); S.alpha_composite(s2); S.alpha_composite(s2)
    dr = ImageDraw.Draw(S)
    for w, c in [(19, (5, 3, 4)), (11, (150, 20, 20))]: dr.text(at, "Ostium", font=f, fill=c, anchor="mm", stroke_width=w, stroke_fill=c)
    M = Image.new("L", (W, H)); ImageDraw.Draw(M).text(at, "Ostium", font=f, fill=255, anchor="mm", stroke_width=3, stroke_fill=255); t = np.clip((yy - 200) / 260, 0, 1)[..., None]; q = Image.fromarray((np.array([246, 237, 219]) * (1 - t ** 2) + np.array([255, 207, 138]) * t ** 2).astype(np.uint8)).convert("RGBA"); q.putalpha(M); S.alpha_composite(q)
    for im, n in [(bare, "ostium_banner_notitle"), (S.convert("RGB"), "ostium_banner")]:
        for w, h in SIZES: im.resize((w, h), Image.LANCZOS).save(os.path.join(out, f"{n}_{w}x{h}.png"))
if __name__ == "__main__": main(*sys.argv[1:3])
