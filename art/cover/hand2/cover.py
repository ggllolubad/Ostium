"""The itch cover "The Hand": the still with and without its title, and GitHub's social preview.
    python3 art/cover/hand2/cards.py <cards> --ws <card-art workspace>      # the game's cards (again after every change of the card frame)
    python3 art/cover/hand2/cover.py <work> <cards> <out> [--sf 2] [--redraw]
    python3 art/cover/hand2/anim.py  <work> <cards> <out>                   # the GIF: its first frame is the still"""
import argparse, os, subprocess, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import scene as SC


def node(*a, **env): subprocess.run(["node", *a], check=True, env=dict(os.environ, NODE_PATH=subprocess.check_output(["npm", "root", "-g"], text=True).strip(), **env), stdout=subprocess.DEVNULL)
def title(work, sf, frame):
    """OSTIUM and its line, set by title.js in the frame's own size."""
    p = f"{work}/title_{frame}_{sf}"; node(f"{HERE}/title.js", p + ".svg", frame); node(f"{HERE}/../paint/svg_png.js", f"{p}.svg={p}.png", SCALE=str(sf)); return Image.open(p + ".png").convert("RGBA")
def parts(work, sf, names, force=False):
    d = f"{work}/parts_{sf}"; need = [n for n in names if force or not os.path.exists(f"{d}/{n.split('=')[-1]}.png")]
    if need: node(f"{HERE}/draw.js", d, *need, SF=str(sf))
    return d
def under(size, sf):
    """The line under the title stands on his crown: a little dark behind it."""
    d = Image.new("L", size); ImageDraw.Draw(d).rectangle([250 * sf, 300 * sf, 1010 * sf, 334 * sf], fill=170); q = Image.new("RGBA", size, (4, 6, 11, 0)); q.putalpha(SC.blur(d, 16 * sf)); return q
STILL = ["king_back", "king_body", "king_eyes@0,0,0,0=eyes_rest", "hand_l_back", "hand_l_front", "hand_r_back", "hand_r_front"]


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("work"); a.add_argument("cards"); a.add_argument("out"); a.add_argument("--sf", type=int, default=2); a.add_argument("--redraw", action="store_true"); a = a.parse_args(); os.makedirs(a.out, exist_ok=True); sf = a.sf
    P = parts(a.work, sf, STILL, a.redraw); bare0 = SC.Scene(P, a.cards, sf).frame(); full = SC.Scene(P, a.cards, sf, crown=0.6).frame(); crop = lambda im: im.crop((SC.PAD * sf, SC.PAD * sf, (SC.PAD + SC.W) * sf, (SC.PAD + SC.H) * sf)); bare = crop(full); p = lambda n: os.path.join(a.out, n)
    named = crop(bare0).convert("RGBA"); t = title(a.work, sf, "cover")
    named.alpha_composite(under(t.size, sf))
    named.alpha_composite(t); named = named.convert("RGB")
    for im, n in [(named, "ostium_cover"), (bare, "ostium_cover_notitle")]:
        for w, h in [(630, 500), (1260, 1000)] + ([(2520, 2000)] if sf > 1 else []): (im if im.size == (w, h) else im.resize((w, h), Image.LANCZOS)).save(p(f"{n}_{w}x{h}.png"))
    # wide: the King, the hands and the cards on the right, the title on the left
    k = 0.71; ox, oy = 486, -50; big = full.resize((round(full.width / sf * k * 2), round(full.height / sf * k * 2)), Image.LANCZOS); wide = Image.new("RGB", (2560, 1280), (5, 7, 12)); wide.paste(big, (round((ox - SC.PAD * k) * 2), round((oy - SC.PAD * k) * 2)))
    import numpy as np
    x = np.linspace(0, 1, 2560)[None, :, None]; m = np.clip((x - 0.2) / 0.3, 0.0, 1); m = 0.22 + 0.78 * m * m * (3 - 2 * m); wide = Image.fromarray((np.asarray(wide).astype(np.float32) * m + np.array([5, 7, 12]) * (1 - m)).astype(np.uint8)).convert("RGBA")
    wide.alpha_composite(title(a.work, 2, "social")); wide.convert("RGB").resize((1280, 640), Image.LANCZOS).save(p("ostium_social_1280x640.jpg"), quality=92, optimize=True); assert os.path.getsize(p("ostium_social_1280x640.jpg")) < 1_000_000
