"""ruler_report.py: ruler win rates from a world sweep folder, optionally against a second (adapted) sweep.

  python3 balance/ruler_report.py balance/sweeps/door1_v2 [balance/sweeps/door1_v2_adapt]

Win rate = fights won against that ruler / fights reached. With a second folder, only the companies present in both
are compared, so the adapted column shows what reading the ruler's weakness is worth."""
import json, glob, os, sys, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = json.load(open(os.path.join(ROOT, 'data', 'enemies.json')))
W = json.load(open(os.path.join(ROOT, 'data', 'worlds.json')))


def load(d, comps=None):
    rec = collections.defaultdict(lambda: [0, 0])
    runs = collections.defaultdict(lambda: [0, 0])
    for f in glob.glob(os.path.join(d, '*.jsonl')):
        ck, w = os.path.basename(f)[:-6].split('__')
        if comps and ck not in comps:
            continue
        for l in open(f):
            r = json.loads(l)
            runs[w][0] += r['outcome'] == 'victory'
            runs[w][1] += 1
            for x in r['fights']:
                if x['tier'] == 'boss':
                    rec[x['name']][0] += x['won']
                    rec[x['name']][1] += 1
    return rec, runs


a = sys.argv[1]
b = sys.argv[2] if len(sys.argv) > 2 else None
comps = None
if b:
    comps = {os.path.basename(f)[:-6].split('__')[0] for f in glob.glob(os.path.join(b, '*.jsonl'))}
ra, wa = load(a, comps)
rb, wb = load(b) if b else ({}, {})
print(f"{'world':<9}{'ruler':<30}{'win':>10}" + (f"{'adapted':>10}" if b else ''))
for w in sorted(W, key=lambda k: W[k]['story']):
    for k in W[w]['bosses']:
        n = E[k]['name']
        x = ra.get(n, [0, 0])
        line = f"{w:<9}{n:<30}{x[0]:>3}/{x[1]:<3}{(x[0] * 100 // x[1]) if x[1] else 0:>3}%"
        if b:
            y = rb.get(n, [0, 0])
            line += f"{y[0]:>5}/{y[1]:<3}{(y[0] * 100 // y[1]) if y[1] else 0:>3}%"
        print(line)
print()
for w in sorted(W, key=lambda k: W[k]['story']):
    x = wa.get(w, [0, 0])
    line = f"{w:<9} clears {x[0]:>3}/{x[1]:<3} {(x[0] * 100 // x[1]) if x[1] else 0:>3}%"
    if b:
        y = wb.get(w, [0, 0])
        line += f"   adapted {y[0]:>3}/{y[1]:<3} {(y[0] * 100 // y[1]) if y[1] else 0:>3}%"
    print(line)
