"""The game's own cards for the cover, the GIF, the social preview and the banner, shot by tests/card_shots.gd with the newest card pictures.
    python3 art/cover/hand2/cards.py <out dir> [--game <project folder>] [--godot <binary>] [--scale 2.64] [--ws <folder with card pictures>] [<card id> ...]
Without ids: the four of layout.json and the banner's. The pictures come from the branch origin/cardart-workspace (its finished 1120 x 612 renders,
cardart_cm/out/*/_full) as long as they are not in the game; once they are merged, leave --ws out and drop ART: the game's own are used.
Run it again whenever the card frame changes (scripts/ui_card.gd, shaders/card_*.gdshader), then cover.py, anim.py and banner.py."""
import argparse, glob, json, os, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
a = argparse.ArgumentParser(); a.add_argument("out"); a.add_argument("--game", default="/home/claude/play"); a.add_argument("--godot", default="/home/claude/godot/Godot_v4.3-stable_linux.x86_64")
a.add_argument("--scale", default="2.64"); a.add_argument("--ws"); a.add_argument("ids", nargs="*"); a = a.parse_args()
lay = json.load(open(os.path.join(HERE, "layout.json"))); ids = a.ids or [lay["play"]["card"]] + [c[0] for c in lay["fan"]["cards"]] + lay.get("banner_cards", [])
ids = list(dict.fromkeys(ids)); out = os.path.abspath(a.out); os.makedirs(out, exist_ok=True); env = dict(os.environ, NOLESSONS="1")
cards = json.load(open(os.path.join(ROOT, "data/cards.json")))
if a.ws:
    d = tempfile.mkdtemp(); env["ART_DIR"] = d
    for i in ids:
        f = glob.glob(os.path.join(a.ws, "cardart_cm/out/*/*/_full", i + ".png")) + glob.glob(os.path.join(a.ws, "cardart_cm/out/*/_full", i + ".png"))
        if not f: print("no new picture for", i, "(the game's is used)"); continue
        shutil.copy(f[0], os.path.join(d, cards[i].get("art", i) + ".png"))
if os.path.abspath(a.game) != ROOT: shutil.copy(os.path.join(ROOT, "tests/card_shots.gd"), os.path.join(a.game, "tests/card_shots.gd"))
r = subprocess.run(["xvfb-run", "-a", "-s", "-screen 0 1920x1200x24", a.godot, "--path", a.game, "--rendering-driver", "opengl3", "--script", "res://tests/card_shots.gd", "--", out, a.scale, *ids], env=env, capture_output=True, text=True)
print("\n".join(l for l in (r.stdout + r.stderr).splitlines() if l.startswith(("card ", "art ")) or "SCRIPT ERROR" in l or "Parse Error" in l)); missing = [i for i in ids if not os.path.exists(f"{out}/{i}.png")]
sys.exit("not drawn: " + ", ".join(missing) if missing else 0)
