"""Step 2 of the animated cover: the King's gaze, glow and squint for every frame, and his layer rendered once per state.
    python3 art/cover/anim/eyes.py <work dir> <cards dir>"""
import json, math, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A, CARDS = sys.argv[1], sys.argv[2]; FPS, DUR = 15, 3.4
N = int(FPS * DUR)
def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def eye(t):
    look = ease((t - 0.1) / 0.4) * (1 - ease((t - 2.55) / 0.6))
    w = 0.0
    if 0.5 <= t <= 2.55:
        ph = (t - 0.5) / 2.05 * 2 * math.pi
        w = math.sin(ph / 2) ** 2   # wander strength rises and falls inside the look
        ex, ey = 2.4 * math.sin(ph) * w, -1.0 * math.sin(2 * ph) * w
    else:
        ex = ey = 0.0
    q = lambda v, s=0.25: round(v / s) * s
    sq = ease((t - 0.25) / 0.45) * (1 - ease((t - 2.45) / 0.6))   # the squint follows the look a beat later
    return (q(ex * look), q(-4 * look + ey * look), q(look, 0.05), q(7 * look), q(sq, 0.1))
params = [eye(i / FPS) for i in range(N)]
uniq = sorted(set(params))
os.makedirs(f'{A}/K', exist_ok=True)
pairs = []
for p in uniq:
    key = '_'.join(f'{v:g}' for v in p)
    png = f'{A}/K/{key}.png'
    if not os.path.exists(png):
        svg = f'{A}/K/{key}.svg'
        subprocess.run(['node', os.path.join(HERE, 'c_the_hand_anim.js'), svg, CARDS, 'cover'], env=dict(os.environ, ONLY='king', EYE=','.join(f'{v:g}' for v in p)), check=True, stdout=subprocess.DEVNULL)
        pairs.append(f'{svg}={png}')
for i in range(0, len(pairs), 20):
    subprocess.run(['node', os.path.join(HERE, '..', 'paint', 'svg_png.js'), *pairs[i:i + 20]], check=True, stdout=subprocess.DEVNULL)
json.dump([['_'.join(f'{v:g}' for v in p), p[2]] for p in params], open(f'{A}/eyes.json', 'w'))
print(len(uniq), 'eye states')
