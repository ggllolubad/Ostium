"""The Vortex as the itch page banner (Cole, 2026-12-09: "make the card vortex swirl cover art the banner and expand
it"). The cover's storm repainted 3:1 (c_vortex.js with BANNER=1), its figures and cards laid exactly as on the cover
but shifted so the door stands in the middle, and the new width either side filled: the rest of the callings join
the party (the Alchemist on the left, the Oracle on the right), two more rulers sit enthroned at the two edges (the Barrow
King far left, the Drowned King right), more of the deck whirls out to the edges. The title in the middle, as on the cover.
    python3 art/cover/paint/vortex_banner.py <storm.png: c_vortex.js BANNER=1 at 3000x1000> <rigs dir> <cards dir> <out dir>
PALETTE=night (or any c_vortex.js palette) must match the storm's.
Writes ostium_banner_1920x640.png, ostium_banner_960x320.png and the same without the title."""
import math, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vortex as V
from pose import motion_key
import titles as T

DX = 840                       # the cover's frame sits in the middle of the banner's, 840 px in (2x)
BW, BH = 3000, 1000
V.DOOR = (V.DOOR[0] + DX, V.DOOR[1])
# the sky's glow on the figures, by palette
V.SKY = {"night": (120, 150, 255), "ink": (255, 206, 140), "ember": (255, 130, 110), "dusk": (255, 200, 130), "storm": (170, 200, 255), "venom": (200, 240, 120)}.get(os.environ.get("PALETTE", "ember"))


def main(storm, rigs, cards, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    base = Image.open(storm).convert("RGBA")
    assert base.size == (BW, BH), base.size
    R = lambda k: os.path.join(rigs, k)
    C = lambda k: os.path.join(cards, k + ".png")
    x = lambda v: v + DX
    card, place = V.card, V.place
    # far: the deck deep in the whirl, the cover's and more out toward the new edges
    FAR = [("swap", 560, 70, 70, -20), ("du_quickstep", 760, 150, 78, 34), ("el_sigil_flick", 420, 230, 64, 60), ("bw_brace", 880, 300, 70, -48),
           ("graveyard_dirt", 330, 90, 74, 12), ("du_parry", 1000, 60, 66, 70), ("el_ward_sigil", 220, 300, 60, -70), ("pin_the_poppet", 700, 30, 58, 100)]
    FAR_NEW = [("du_parry", -560, 120, 66, -40), ("swap", -300, 40, 60, 30), ("el_ward_sigil", -700, 330, 58, 64), ("graveyard_dirt", -120, 250, 62, -18),
               ("bw_brace", 1420, 90, 66, 40), ("el_sigil_flick", 1700, 240, 60, -56), ("pin_the_poppet", 1960, 70, 58, 20), ("du_quickstep", 1300, 330, 64, -30)]
    for cid, cx, cy, h, r in FAR + FAR_NEW:
        card(base, C(cid), (x(cx), cy), h, r, blur_len=h * 0.5, k_haze=0.3, glow=False)
    MID = [("el_spark_shower", 470, 140, 150, -24), ("deaths_ledger", 860, 120, 136, 30), ("du_final_judgment", 640, 60, 120, 14), ("bw_shatterguard", 1060, 140, 140, -36)]
    MID_NEW = [("witching_hour", -420, 200, 140, 26), ("du_counter_time", -150, 60, 126, -30), ("bw_vengeance", 1500, 200, 144, -20), ("evil_eye", 1820, 120, 130, 34)]
    for cid, cx, cy, h, r in MID + MID_NEW:
        card(base, C(cid), (x(cx), cy), h, r, blur_len=h * 0.45, k_haze=0.1)
    # far figures: the Shattered God (cover); the Barrow King deep on the right
    place(base, R("shattered_god"), motion_key("foe_shattered_god", "shatter", i=1, amp=0.75), (x(180), 720), 660, flip=True, k_haze=0.22, rim_k=0.8)
    place(base, R("barrow_king"), motion_key("foe_barrow_king", "axe", i=1), (x(-640), 830), 640, flip=True, k_haze=0.24, rim_k=0.8)   # the far left edge, facing in
    # mid: the Hexweaver and the Elementalist (cover), the Oracle beside them; the Anvil Titan (cover)
    place(base, R("hexweaver"), motion_key("hero_hexweaver", "raise_poppet", i=1), (x(110), 940), 430, k_haze=0.15, dark=0.1, rot=4)
    place(base, R("elementalist"), motion_key("hero_elementalist", "invoke", i=0, amp=1.1), (x(540), 950), 480, k_haze=0.08, rot=3)
    place(base, R("anvil_titan"), motion_key("foe_anvil_titan", "full_blow", i=1, amp=1.1), (x(1110), 1110), 960, rot=-6, rim_k=1.1, rim_w=6)
    place(base, R("oracle"), motion_key("hero_oracle", "omen", i=1), (x(1470), 1000), 560, flip=True, k_haze=0.06, dark=0.0, rot=-3)   # the right side, facing in
    # near: the Drowned King on his throne at the right edge; the Duelist and the Bulwark (cover); the Alchemist
    # throwing from the far left
    place(base, R("drowned_king"), motion_key("foe_drowned_king", "decree", i=1), (x(1860), 1130), 780, rim_k=1.1, rim_w=6)
    place(base, R("duelist"), motion_key("hero_duelist", "thrust", i=1, amp=1.25), (x(990), 1060), 560, flip=True, rot=-10, extra={"upperarm_n": -48, "forearm_n": -10, "hand_n": -20}, rim_k=1.2)
    place(base, R("alchemist"), motion_key("hero_alchemist", "throw", i=1), (x(-600), 1190), 730, rot=4, rim_k=1.2, rim_w=6)
    place(base, R("bulwark"), motion_key("hero_bulwark", "door_bash", i=1, amp=1.3), (x(190), 1140), 640, rot=5, rim_k=1.2, rim_w=7)
    for cid, cx, cy, h, r in [("bw_vengeance", 960, 250, 180, 18), ("witching_hour", 1215, 300, 160, -28), ("du_counter_time", 760, 270, 120, 40),
                              ("deaths_ledger", -330, 330, 170, -22), ("el_spark_shower", 1640, 330, 170, 26)]:
        card(base, C(cid), (x(cx), cy), h, r, blur_len=h * 0.5)
    # the nearest, huge and soft, flung past the camera
    card(base, C("bw_mace_blow"), (x(1190), 60), 330, 38, blur_len=80, dof=5)
    card(base, C("evil_eye"), (x(640), 1000), 300, -14, dof=6)
    card(base, C("el_afterglow"), (x(60), 1000), 320, 24, dof=6)
    card(base, C("du_ride_the_lightning"), (x(1240), 940), 300, -36, dof=6)
    card(base, C("bw_shatterguard"), (x(-760), 60), 300, -30, blur_len=70, dof=5)
    card(base, C("du_final_judgment"), (x(2060), 980), 300, 22, dof=6)
    card(base, C("el_spark_shower"), (x(-640), 990), 300, -24, dof=6)
    card(base, C("witching_hour"), (x(1990), 50), 300, 32, blur_len=70, dof=5)
    # embers streaking past
    rng = np.random.default_rng(3)
    ov = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for _ in range(200):
        a = rng.uniform(0, 2 * math.pi)
        r = rng.uniform(150, 1600)
        ex, ey = V.DOOR[0] + math.cos(a) * r * 1.6, V.DOOR[1] + math.sin(a) * r * 0.5
        tx, ty = -math.sin(a), math.cos(a)
        l = rng.uniform(8, 30)
        col = (255, 210, 130) if os.environ.get('PALETTE') != 'night' or rng.uniform() < 0.35 else (200, 230, 255)
        d.line([(ex, ey), (ex - tx * l, ey - ty * l)], fill=col + (int(rng.uniform(120, 230)),), width=int(rng.uniform(2, 4)))
    base.alpha_composite(ov.filter(ImageFilter.GaussianBlur(0.8)))
    # the edges sink into dark, the foot darkest
    yy, xx = np.mgrid[0:BH, 0:BW].astype(np.float32)
    v = np.sqrt(((xx - BW / 2) / (BW * 0.6)) ** 2 + ((yy - BH * 0.42) / (BH * 0.7)) ** 2)
    k = 1 - 0.55 * np.clip(v - 0.45, 0, 1) ** 1.3
    bare = Image.fromarray(np.clip(np.asarray(base.convert("RGB"), np.float32) * k[..., None], 0, 255).astype(np.uint8))
    bare.resize((1920, 640), Image.LANCZOS).save(os.path.join(out_dir, "ostium_banner_notitle_1920x640.png"))
    bare.resize((960, 320), Image.LANCZOS).save(os.path.join(out_dir, "ostium_banner_notitle_960x320.png"))
    # the title, set as on the cover (titles.vortex_title), centred over the door
    b = T.arr(bare)
    b[:10] = b[10:11]
    m = Image.new("L", (BW, BH), 0)
    from PIL import ImageFont
    ImageDraw.Draw(m).text((BW / 2, BH * 0.45), "Ostium", font=ImageFont.truetype(T.BL, int(160 * T.SS)), fill=255, anchor="mm")
    ma = T.arr(m)
    halo = m.filter(ImageFilter.MaxFilter(13))
    ha = T.arr(halo.filter(ImageFilter.GaussianBlur(10)))
    sh = T.arr(ImageChops.offset(halo, 6, 12).filter(ImageFilter.GaussianBlur(20)))
    b = b * (1 - 0.6 * sh[..., None]) * (1 - 0.8 * ha[..., None])
    b = b * (1 - ma[..., None]) + np.array([0.925, 0.875, 0.76]) * 0.96 * ma[..., None]
    full = T.to_img(b)
    full.resize((1920, 640), Image.LANCZOS).save(os.path.join(out_dir, "ostium_banner_1920x640.png"))
    full.resize((960, 320), Image.LANCZOS).save(os.path.join(out_dir, "ostium_banner_960x320.png"))


if __name__ == "__main__":
    main(*sys.argv[1:5])
