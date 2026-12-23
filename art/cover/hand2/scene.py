"""The cover's scene, put together from its drawn parts: one function for the still, the frames of the GIF and the wide pictures, so they cannot drift apart
(the still IS frame 0). Everything is in cover space (1260 x 1000), times sf. See cover.py for the build."""
import json, math, os, subprocess
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); PAD = 240; W, H = 1260, 1000
FIRE, FIREL = (255, 140, 40), (255, 196, 106); CW, CH, CPAD = 186 * 1.32, 252 * 1.32, 40 * 1.32


def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def blur(im, r):
    """A wide blur is done small: the same picture for a tenth of the work."""
    k = max(1, int(r // 6))
    if k == 1: return im.filter(ImageFilter.GaussianBlur(r))
    s = im.resize((max(1, im.width // k), max(1, im.height // k)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(r / k))
    return s.resize(im.size, Image.BICUBIC)


class Scene:
    def __init__(s, parts, cards, sf=1, crown=0.0):
        """parts: folder of draw.js at SF=sf; cards: folder of cards.py. The canvas is the padded one, so a wide frame can look past the cover's edges.
        crown: how far his crown comes out of the dark (0 on the cover, where the title stands on it)."""
        s.crown = crown; s.sf, s.parts, s.lay = sf, parts, json.load(open(os.path.join(HERE, "layout.json"))); s.S = ((W + 2 * PAD) * sf, (H + 2 * PAD) * sf); s.cards_dir = cards
        s.L = {}; s.warm = s._warm(); s.fan = [s.card(c, *s.on_fan(a)) for c, a in s.lay["fan"]["cards"]]; s.play = s.card(s.lay["play"]["card"], s.lay["play"]["c"], s.lay["play"]["a"])
        s.bg = s.background(); s.kbase = {}; s.fanlight = s.glow(s.fan, 0.82); s.playlight = s.glow([s.play], 1.12, hot=True); s.loose = np.asarray(blur(Image.fromarray(s.playlight), 30 * sf)); s.embers = s.make_embers()
        s.lhb, s.lht = s.hand("hand_l_back"), s.hand("hand_l_front"); s.right = s.hand("hand_r_back")
        for c in s.fan: s.right.alpha_composite(s.shade_under(c, s.right)); s.right.alpha_composite(c)
        s.right.alpha_composite(s.hand("hand_r_front")); s.vig = s.vignette()

    def part(s, n):
        if n not in s.L: s.L[n] = Image.open(f"{s.parts}/{n}.png").convert("RGBA"); assert s.L[n].size == s.S, (n, s.L[n].size, s.S)
        return s.L[n]
    def px(s, p): return ((p[0] + PAD) * s.sf, (p[1] + PAD) * s.sf)
    def on_fan(s, a):
        g, r = s.lay["fan"]["g"], s.lay["fan"]["reach"]; t = math.radians(a); return (g[0] + r * math.sin(t), g[1] - r * math.cos(t)), a
    def grid(s, k=4):
        y, x = np.mgrid[0:s.S[1] // k, 0:s.S[0] // k].astype(np.float32); return (x + 0.5) * k / s.sf - PAD, (y + 0.5) * k / s.sf - PAD
    def up(s, a): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize(s.S, Image.BICUBIC))

    def card(s, cid, c, a):
        im = Image.open(f"{s.cards_dir}/{cid}.png").convert("RGBA"); k = (CW + 2 * CPAD) / im.width; z = s.sf * k; t = math.radians(a); cx, cy = s.px(c); ca, sa = math.cos(t), math.sin(t)
        if z < 0.75: im = im.resize((round(im.width * z * 1.25), round(im.height * z * 1.25)), Image.LANCZOS); z = 1 / 1.25   # first near its size, so the turn does not alias
        # out (x, y) -> in: turn back about the centre, then scale
        o = im.transform(s.S, Image.AFFINE, (ca / z, sa / z, im.width / 2 - (ca * cx + sa * cy) / z, -sa / z, ca / z, im.height / 2 - (-sa * cx + ca * cy) / z), resample=Image.BICUBIC)
        return o
    def solid(s, c):
        """The card's own body, without its soft shadow."""
        return c.getchannel("A").point(lambda v: 255 if v > 190 else 0)

    def _warm(s):
        """How much of the cards' fire reaches each place: falls off with the distance from the two lights."""
        x, y = s.grid(); p, g = s.lay["play"]["c"], s.lay["fan"]["g"]; f = lambda cx, cy, r: 1 / (1 + ((x - cx) ** 2 + (y - cy) ** 2) / r ** 2)
        return np.clip(f(p[0], p[1], 260) + f(g[0] - 20, g[1] - 190, 290), 0, 1.4)

    def background(s):
        x, y = s.grid(); g0, g1 = np.array([5, 7, 12.]), np.array([20, 33, 50.]); d = np.hypot((x - 634) / 760, (y - 330) / 640); a = g0 + (g1 - g0) * np.clip(1 - d, 0, 1)[..., None] ** 1.1
        rng = np.random.default_rng(5); sh = np.zeros_like(x)
        for i in range(11):   # moonlight let down through the water in slanting shafts, each with its own edge
            x0, w, k, b = -240 + i * 150 + rng.uniform(-40, 40), rng.uniform(24, 70), rng.uniform(0.05, 0.16), rng.uniform(0.18, 0.3); u = (x - x0 - (y + 240) * b) / (w * (1 + (y + 240) / 900)); sh += k * np.exp(-u ** 4) * np.clip(1 - (y + 100) / 900, 0, 1)
        a = a + sh[..., None] * np.array([90, 130, 160.])
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize(s.S, Image.BICUBIC).convert("RGBA"); d = ImageDraw.Draw(im, "RGBA"); R = np.random.default_rng(9)
        for _ in range(130):   # silt, hanging
            q = s.px((R.uniform(-PAD, W + PAD), R.uniform(-PAD, 950))); r = R.uniform(0.5, 1.7) * s.sf; d.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=(150, 185, 205, int(R.uniform(8, 40))))
        return im

    def edge(s, im, dx, dy, w=1.2):
        a = im.getchannel("A"); return ImageChops.subtract(a, ImageChops.offset(a, int(dx * s.sf), int(dy * s.sf))).filter(ImageFilter.GaussianBlur(w * s.sf))
    def lit(s, im, k, tint=(0, 0, 0)):
        """The drawn part times a map of light (h, w) or a number; what is lost goes toward the tint."""
        a = np.asarray(im); rgb = a[..., :3].astype(np.float32); m = k[..., None] if isinstance(k, np.ndarray) else k; rgb = rgb * m + np.array(tint, np.float32) * (1 - m); return Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), a[..., 3]]))

    def king(s, eye):
        """The King in the dark behind the cards: seen as far as their fire reaches him, and by the moon on his edges."""
        if "k" not in s.kbase:
            x, y = s.grid(); d = np.hypot((x - 634) / 330, (y - 470) / 300); m = 0.11 + 0.5 * np.exp(-(d / 0.86) ** 2.6) + 0.12 * s.warm * np.exp(-(d / 1.7) ** 4); m = np.maximum(m, s.crown * np.exp(-(np.abs(x - 634) / 620) ** 3 - (np.maximum(0, y - 330) / 90) ** 2)); m *= 1 - 0.55 * np.clip((y - 690) / 200, 0, 1); m = s.up(m).astype(np.float32) / 255
            b = Image.new("RGBA", s.S); b.alpha_composite(s.part("king_back")); b.alpha_composite(s.part("king_body")); o = s.lit(b, m, (6, 10, 18))
            e = np.asarray(s.edge(b, 1, 4, 0.8)).astype(np.float32) / 255; dk = s.up(np.clip(1.05 - np.clip((y - 260) / 520, 0, 1), 0, 1)).astype(np.float32) / 255; c = Image.new("RGBA", s.S, (158, 194, 222, 255)); c.putalpha(Image.fromarray(np.clip(e * dk * 150, 0, 255).astype(np.uint8))); o.alpha_composite(c); s.kbase["k"] = o; s.kbase["m"] = m
        if eye not in s.kbase:
            s.kbase[eye] = s.lit(Image.open(f"{s.parts}/eyes_{eye}.png").convert("RGBA"), np.clip(s.kbase["m"] * 2.0 + 0.08, 0, 1.12), (6, 10, 18))
        return s.kbase["k"], s.kbase[eye]

    def hand(s, n):
        x, y = s.grid(); g = s.lay["left" if "_l_" in n else "right"]["p"]; m = np.clip(1.04 - np.clip((y - g[1] + 40) / 300, 0, 1) * 0.74, 0, 1.12) / 1.2; m = s.up(m).astype(np.float32) / 255 * 1.2; return s.lit(s.part(n), m, (8, 12, 20))
    def shade_under(s, c, on):
        """A card's shadow on what lies behind it, and only there."""
        a = blur(ImageChops.offset(s.solid(c), int(-5 * s.sf), int(9 * s.sf)), 7 * s.sf).point(lambda v: int(v * 0.7)); o = Image.new("RGBA", s.S, (6, 4, 6, 0)); o.putalpha(ImageChops.multiply(a, on.getchannel("A"))); return o

    def glow(s, cs, k, hot=False):
        m = Image.new("L", s.S)
        for c in cs: m = ImageChops.lighter(m, s.solid(c))
        o = np.zeros((s.S[1], s.S[0], 3), np.float32)
        for r, col, q in ([(84, (170, 62, 18), 0.95), (26, FIRE, 0.95), (9, (255, 176, 84), 0.95)] + ([(5, (255, 236, 190), 1.0)] if hot else [])): o += np.asarray(blur(m, r * s.sf)).astype(np.float32)[..., None] / 255 * np.array(col, np.float32) * q * k
        o *= 1 - 0.86 * np.asarray(blur(m, 5 * s.sf)).astype(np.float32)[..., None] / 255   # no light where the card itself is: it shows when the card has burnt away
        return np.clip(o, 0, 255).astype(np.uint8)

    def make_embers(s):
        R = np.random.default_rng(3); o = []
        for (cx, cy), n, sp in [((s.lay["fan"]["g"][0], s.lay["fan"]["g"][1] - 60), 24, 240), ((s.lay["play"]["c"][0], s.lay["play"]["c"][1] + 100), 20, 220)]:
            for _ in range(n):
                a = (R.random() - 0.5) * 2; o.append(dict(x=cx + math.sin(a) * (120 + R.random() * sp) + (R.random() - 0.5) * 80, y=cy + 40 - R.random() * 60, rise=260 + R.random() * 360, drift=(R.random() - 0.5) * 70, ph=R.random(), r=1.2 + R.random() * 3, L=6 + R.random() * 14, col=FIREL if R.random() < 0.5 else FIRE, halo=R.random() < 0.3, loops=1 if R.random() < 0.6 else 2))
        return o
    def draw_embers(s, u0, extra=()):
        lay = Image.new("RGBA", s.S); d = ImageDraw.Draw(lay); halo = Image.new("RGBA", s.S); dh = ImageDraw.Draw(halo); f = s.sf
        for e in s.embers:
            u = (u0 * e["loops"] + e["ph"]) % 1; x, y = s.px((e["x"] + e["drift"] * u + 6 * math.sin(u * 9 + e["ph"] * 6), e["y"] - e["rise"] * u)); al = int(255 * min(1, u / 0.15) * min(1, (1 - u) / 0.3) * 0.85)
            w, l = e["r"] * f * 0.62, e["L"] * f; d.polygon([(x - w * 0.5, y + w), (x - w, y - l * 0.35), (x + f - w * 0.3, y - l), (x + f + w * 0.3, y - l), (x + w, y - l * 0.35), (x + w * 0.5, y + w)], fill=e["col"] + (al,))
            if e["halo"]: r = e["r"] * 3 * f; dh.ellipse([x - r, y - r, x + r, y + r], fill=FIRE + (al // 4,))
        for (x, y, u, w) in extra:
            x, y = s.px((x, y)); al = int(255 * (1 - u)); d.line([(x, y), (x + f, y - (8 + 10 * (1 - u)) * f)], fill=(255, 200, 110, al), width=w * f); dh.ellipse([x - 7 * f, y - 7 * f, x + 7 * f, y + 7 * f], fill=FIRE + (al // 3,))
        halo = halo.filter(ImageFilter.GaussianBlur(4 * f)); halo.alpha_composite(lay); return halo

    def vignette(s):
        x, y = s.grid(); d = np.hypot((x - 634) / 820, (y - 560) / 700); return s.up(1 - 0.72 * np.clip((d - 0.5) / 0.6, 0, 1) ** 1.2 * (1 - 0.5 * s.crown)).astype(np.float32) / 255
    def screen(s, base, rgb, k=1.0):
        b = np.asarray(base)[..., :3].astype(np.float32); g = rgb.astype(np.float32) * k; return Image.fromarray((255 - (255 - b) * (255 - np.clip(g, 0, 255)) / 255).astype(np.uint8)).convert("RGBA")
    def moved(s, im, dy=0, deg=0, c=None):
        if not dy and not deg: return im
        c = s.px(c or s.lay["right"]["p"]); a = math.radians(deg); ca, sa = math.cos(a), math.sin(a); dy *= s.sf
        return im.transform(s.S, Image.AFFINE, (ca, sa, c[0] - ca * c[0] - sa * (c[1] - dy), -sa, ca, c[1] + sa * c[0] - ca * (c[1] - dy)), resample=Image.BICUBIC)

    def frame(s, eye="rest", lift=0, card=None, card_dy=0, play_k=1.0, right=(0, 0), u=0.0, sparks=(), glow_eyes=0.0, loose=0.0):
        """loose: 0 the played card's light hugs its edge, 1 it has no edge to hug any more (the card is burning away)."""
        f = s.bg.copy(); k, e = s.king(eye); f.alpha_composite(k); f.alpha_composite(e)
        if glow_eyes > 0:
            g = Image.new("L", s.S); d = ImageDraw.Draw(g)
            for p in [(540, 470), (728, 470)]:
                q = s.px(p)
                for r, v in [((58, 22), 110), ((24, 9), 170)]: d.ellipse([q[0] - r[0] * s.sf, q[1] - r[1] * s.sf, q[0] + r[0] * s.sf, q[1] + r[1] * s.sf], fill=v)
            g = np.asarray(blur(g, 13 * s.sf)).astype(np.float32)[..., None] / 255; f = s.screen(f, g * np.array([165, 220, 255], np.float32), glow_eyes)
        f = s.screen(f, s.fanlight)
        if play_k > 0:
            q = s.playlight if not loose else (s.playlight * (1 - loose) + s.loose * loose).astype(np.uint8); z = round((lift + card_dy) * s.sf); f = s.screen(f, np.roll(q, -z, 0) if z else q, play_k)
        f.alpha_composite(s.moved(s.lhb, lift)); c = s.play if card is None else card
        if c is not False: c = s.moved(c, lift + card_dy); f.alpha_composite(s.shade_under(c, s.moved(s.lhb, lift))); f.alpha_composite(c)
        f.alpha_composite(s.moved(s.lht, lift)); f.alpha_composite(s.moved(s.right, *right)); f.alpha_composite(s.draw_embers(u, sparks))
        a = np.asarray(f)[..., :3].astype(np.float32) * s.vig[..., None]; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    def crop(s, im): return im.crop((PAD * s.sf, PAD * s.sf, (PAD + W) * s.sf, (PAD + H) * s.sf))
