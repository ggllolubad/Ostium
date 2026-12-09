"""The vortex cover, composed (Cole, 2026-12-05: posed figures caught mid-action, real cards from the game).
    python3 art/cover/paint/vortex.py <storm.png from c_vortex.js at 1260x1000> <rig dir from rig_hi.js> <cards dir
    from tests/card_shots.gd> <out.png>
The party drives in from the left toward the door; the rulers come down on them from the right. Every figure is the
game's own rig in a key of one of its own attacks (pose.py), rim-lit from the door, the ones further back sunk into the
storm's haze. The deck whirls round the door: real cards, some behind the figures and some in front, the fastest
smeared along their path.
"""
import math, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pose import pose, motion_key
from titles import vortex_title, WW, HH

DOOR = (630, 400)   # the light, in 2x px
# the haze the far figures sink into, per storm palette (c_vortex.js PALETTE)
HAZES = {"ember": [150, 60, 70], "dusk": [90, 80, 70], "storm": [80, 100, 130], "venom": [80, 100, 60], "ink": [110, 85, 60], "night": [60, 70, 150]}
HAZE = np.array(HAZES.get(os.environ.get("PALETTE", "ember"), HAZES["ember"]), np.float32)


# SKY: the storm's own colour, glowing on every figure from the side away from the door and haloing it (set by the
# banner; None on the cover)
SKY = None


def rim(fig, at, strength=1.0, col=(255, 214, 150), w=5, away=False):
    """A rim of the door's light on the side of fig facing it (fig placed with its top-left at `at`); away: from the
    side facing away from the door instead (the sky's light)."""
    a = np.asarray(fig.getchannel("A"), np.float32) / 255
    cx, cy = at[0] + fig.width / 2, at[1] + fig.height / 2
    dx, dy = DOOR[0] - cx, DOOR[1] - cy
    if away:
        dx, dy = -dx, -dy - 400
    L = math.hypot(dx, dy) or 1
    ox, oy = int(round(-dx / L * w)), int(round(-dy / L * w))
    sh = np.roll(np.roll(a, oy, 0), ox, 1)
    e = np.clip(a - sh, 0, 1)
    e = np.asarray(Image.fromarray((e * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
    rgb = np.asarray(fig.convert("RGB"), np.float32)
    rgb = rgb + e[..., None] * np.array(col, np.float32) * strength
    out = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert("RGBA")
    out.putalpha(fig.getchannel("A"))
    return out


def haze(fig, k, dark=0.0):
    rgb = np.asarray(fig.convert("RGB"), np.float32)
    rgb = rgb * (1 - k) + HAZE * k
    rgb *= 1 - dark
    out = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert("RGBA")
    out.putalpha(fig.getchannel("A"))
    return out


def place(base, rig_dir, key, foot, h, flip=False, rot=0, extra=None, k_haze=0.0, dark=0.0, rim_k=1.0, rim_w=5, skip=(), shadow=True):
    fig, g = pose(rig_dir, key, extra, skip=skip)
    s = h / fig.height
    fig = fig.resize((max(1, int(fig.width * s)), max(1, int(fig.height * s))), Image.LANCZOS)
    g = (g[0] * s, g[1] * s)
    if flip:
        fig = fig.transpose(Image.FLIP_LEFT_RIGHT)
        g = (fig.width - g[0], g[1])
    if rot:
        big = Image.new("RGBA", (fig.width * 2, fig.height * 2), (0, 0, 0, 0))
        big.paste(fig, (fig.width // 2, fig.height // 2))
        cg = (g[0] + fig.width // 2, g[1] + fig.height // 2)
        big = big.rotate(-rot, resample=Image.BICUBIC, center=cg)
        bb = big.getbbox()
        fig = big.crop(bb)
        g = (cg[0] - bb[0], cg[1] - bb[1])
    at = (int(foot[0] - g[0]), int(foot[1] - g[1]))
    if k_haze or dark:
        fig = haze(fig, k_haze, dark)
    fig = rim(fig, at, rim_k, w=rim_w)
    if SKY:   # the sky glowing on them: a tint of its colour, a rim of it on the far side, a halo round the silhouette
        rgb = np.asarray(fig.convert("RGB"), np.float32)
        rgb = rgb + (255 - rgb) * np.array(SKY, np.float32) / 255 * 0.14
        t = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert("RGBA"); t.putalpha(fig.getchannel("A")); fig = t
        fig = rim(fig, at, 1.0, col=SKY, w=rim_w + 2, away=True)
        halo = Image.new("RGBA", fig.size, SKY + (0,))
        pad = 40
        big = Image.new("L", (fig.width + 2 * pad, fig.height + 2 * pad), 0)
        big.paste(fig.getchannel("A"), (pad, pad))
        big = big.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.75))
        halo = Image.new("RGBA", big.size, SKY + (0,)); halo.putalpha(big)
        base.alpha_composite(halo, (at[0] - pad, at[1] - pad))
    # a contact shadow of the figure's own shape, thrown down and away from the door
    if shadow:
        sh = Image.new("RGBA", fig.size, (12, 4, 10, 0))
        sh.putalpha(fig.getchannel("A").point(lambda v: int(v * 0.55)).filter(ImageFilter.GaussianBlur(10)))
        base.alpha_composite(sh, (at[0] - 10, at[1] + 8))
    base.alpha_composite(fig, at)


def card(base, path, c, h, rot, blur_len=0, glow=True, dof=0.0, k_haze=0.0):
    im = Image.open(path).convert("RGBA")
    im = im.crop(im.getbbox())
    s = h / im.height
    im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    if k_haze:
        im = haze(im, k_haze)
    if dof:   # out of focus: the nearest, flung past the camera
        pad = int(dof * 3)
        big = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
        big.paste(im, (pad, pad))
        im = big.filter(ImageFilter.GaussianBlur(dof))
    im = im.rotate(-rot, resample=Image.BICUBIC, expand=True)
    at = (int(c[0] - im.width / 2), int(c[1] - im.height / 2))
    if glow:
        g = Image.new("RGBA", im.size, (255, 200, 110, 0))
        g.putalpha(im.getchannel("A").point(lambda v: int(v * 0.6)).filter(ImageFilter.GaussianBlur(14)))
        base.alpha_composite(g, at)
    if blur_len:   # smeared along its path round the door (tangent to the whirl)
        dx, dy = c[0] - DOOR[0], c[1] - DOOR[1]
        L = math.hypot(dx, dy) or 1
        tx, ty = -dy / L, dx / L
        for k in range(6, 0, -1):
            ghost = im.copy()
            ghost.putalpha(im.getchannel("A").point(lambda v, k=k: int(v * 0.1 * (7 - k) / 6)))
            base.alpha_composite(ghost, (int(at[0] - tx * blur_len * k / 6), int(at[1] - ty * blur_len * k / 6)))
    base.alpha_composite(im, at)


def main(storm, rigs, cards, out):
    base = Image.open(storm).convert("RGBA")
    assert base.size == (WW, HH), base.size
    R = lambda k: os.path.join(rigs, k)
    C = lambda k: os.path.join(cards, k + ".png")
    # far: cards deep in the whirl, the Shattered God bursting apart above the left
    # the deck in the whirl: small hazy cards far off round the door, mid-sized ones tumbling between the figures,
    # a few huge and out of focus flung past the camera; each smeared along its path
    FAR = [("swap", 560, 70, 70, -20), ("du_quickstep", 760, 150, 78, 34), ("el_sigil_flick", 420, 230, 64, 60), ("bw_brace", 880, 300, 70, -48),
           ("graveyard_dirt", 330, 90, 74, 12), ("du_parry", 1000, 60, 66, 70), ("el_ward_sigil", 220, 300, 60, -70), ("pin_the_poppet", 700, 30, 58, 100)]
    for cid, x, y, h, r in FAR:
        card(base, C(cid), (x, y), h, r, blur_len=h * 0.5, k_haze=0.3, glow=False)
    MID = [("el_spark_shower", 470, 140, 150, -24), ("deaths_ledger", 860, 120, 136, 30), ("du_final_judgment", 640, 60, 120, 14), ("bw_shatterguard", 1060, 140, 140, -36)]
    for cid, x, y, h, r in MID:
        card(base, C(cid), (x, y), h, r, blur_len=h * 0.45, k_haze=0.1)
    place(base, R("shattered_god"), motion_key("foe_shattered_god", "shatter", i=1, amp=0.75), (180, 720), 660, flip=True, k_haze=0.22, rim_k=0.8)
    # mid: the Hexweaver and the Elementalist behind the line, the Anvil Titan's hammer going up
    place(base, R("hexweaver"), motion_key("hero_hexweaver", "raise_poppet", i=1), (110, 940), 430, k_haze=0.15, dark=0.1, rot=4)
    place(base, R("elementalist"), motion_key("hero_elementalist", "invoke", i=0, amp=1.1), (540, 950), 480, k_haze=0.08, rot=3)
    place(base, R("anvil_titan"), motion_key("foe_anvil_titan", "full_blow", i=1, amp=1.1), (1110, 1110), 960, rot=-6, rim_k=1.1, rim_w=6)
    # near: the Duelist turned to lunge back at the Shattered God, the Bulwark driving his door in from the corner
    place(base, R("duelist"), motion_key("hero_duelist", "thrust", i=1, amp=1.25), (990, 1060), 560, flip=True, rot=-10, extra={"upperarm_n": -48, "forearm_n": -10, "hand_n": -20}, rim_k=1.2)
    place(base, R("bulwark"), motion_key("hero_bulwark", "door_bash", i=1, amp=1.3), (190, 1140), 640, rot=5, rim_k=1.2, rim_w=7)
    for cid, x, y, h, r in [("bw_vengeance", 960, 250, 180, 18), ("witching_hour", 1215, 300, 160, -28), ("du_counter_time", 760, 270, 120, 40)]:
        card(base, C(cid), (x, y), h, r, blur_len=h * 0.5)
    # the nearest, huge and soft, flung past the camera at the corners
    card(base, C("bw_mace_blow"), (1190, 60), 330, 38, blur_len=80, dof=5)
    card(base, C("evil_eye"), (640, 1000), 300, -14, dof=6)
    card(base, C("el_afterglow"), (60, 1000), 320, 24, dof=6)
    card(base, C("du_ride_the_lightning"), (1240, 940), 300, -36, dof=6)
    # embers streaking past in front of everything
    rng = np.random.default_rng(3)
    ov = Image.new("RGBA", base.size, (0, 0, 0, 0))
    from PIL import ImageDraw
    d = ImageDraw.Draw(ov)
    for _ in range(90):
        a = rng.uniform(0, 2 * math.pi)
        r = rng.uniform(150, 900)
        x, y = DOOR[0] + math.cos(a) * r * 1.2, DOOR[1] + math.sin(a) * r * 0.8
        tx, ty = -math.sin(a), math.cos(a)
        l = rng.uniform(8, 30)
        d.line([(x, y), (x - tx * l, y - ty * l)], fill=(255, 210, 130, int(rng.uniform(120, 230))), width=int(rng.uniform(2, 4)))
    base.alpha_composite(ov.filter(ImageFilter.GaussianBlur(0.8)))
    # the edges sink into dark, the floor of the frame darkest
    y, x = np.mgrid[0:HH, 0:WW].astype(np.float32)
    v = np.sqrt(((x - WW / 2) / (WW * 0.62)) ** 2 + ((y - HH * 0.42) / (HH * 0.7)) ** 2)
    k = 1 - 0.55 * np.clip(v - 0.45, 0, 1) ** 1.3
    rgb = np.asarray(base.convert("RGB"), np.float32) * k[..., None]
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(out + ".bare.png")
    vortex_title(out + ".bare.png", out)


if __name__ == "__main__":
    main(*sys.argv[1:5])
