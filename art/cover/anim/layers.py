"""Step 1 of the animated cover: every layer that does not change with the King's gaze, rendered once.
    python3 art/cover/anim/layers.py <work dir> <cards dir from tests/card_shots.gd at scale 1.32>
The hands, the card light and the play light are drawn on a canvas 160 px taller than the cover, so a lifted wrist
never shows a cut edge."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A, CARDS = sys.argv[1], sys.argv[2]
JS, PNG = os.path.join(HERE, "c_the_hand_anim.js"), os.path.join(HERE, "..", "paint", "svg_png.js")
os.makedirs(f"{A}/L", exist_ok=True)
pairs = []
for layer, tall in [("background", 0), ("haze", 0), ("embers", 0), ("grade", 0), ("title", 0), ("card light", 1), ("play light", 1),
                    ("lh back", 1), ("lh card", 1), ("lh thumb", 1), ("right hand", 1)]:
    name = ("T_" if tall else "") + layer.replace(" ", "_")
    env = dict(os.environ, ONLY=layer, **({"TALL": "1"} if tall else {}))
    subprocess.run(["node", JS, f"{A}/L/{name}.svg", CARDS, "cover"], check=True, env=env, stdout=subprocess.DEVNULL)
    pairs.append(f"{A}/L/{name}.svg={A}/L/{name}.png")
subprocess.run(["node", PNG, *pairs], check=True, stdout=subprocess.DEVNULL)
print(len(pairs), "layers")
