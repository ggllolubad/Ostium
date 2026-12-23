#!/usr/bin/env python3
"""census.py: which foes are redrawn (their build lives in a script made since 2026-12-22), which have pictures newer than that script, and which are still old.
   census.py [--json out]   run in the work tree; needs git history back to 2026-12-21"""
import json, os, re, subprocess as s, sys, glob
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..') + '/'; W = R + 'art/party/'
H = '/home/claude/push' if os.path.isdir('/home/claude/push/.git') else R   # the clone that is kept up to date with the branch
g = lambda *a: s.run(['git', '-C', H, *a], capture_output=True, text=True).stdout
def last(p):
    x = g('log', '-1', '--format=%ct', '--', p).strip(); return int(x) if x else 0
t = s.run(['node', 'map_rigs.js'], cwd=W, capture_output=True, text=True).stdout; mp = json.loads(t[t.index('{'):])
E = json.load(open(R + 'data/enemies.json')); WD = json.load(open(R + 'data/worlds.json')); out = {}
new = set(g('log', '--since=2026-12-22T00:00', '--diff-filter=A', '--format=', '--name-only', '--', 'art/party/worlds').split())
ptr = {}   # key -> file its build is required from
for f in glob.glob(W + 'worlds/*.js') + glob.glob(W + 'dirAC*.js'):
    T = open(f).read(); im = {}; Q = '[' + chr(39) + chr(34) + ']'; RQ = r"require\(" + Q + r"\./(?:worlds/)?(\w+)(?:\.js)?" + Q + r"\)"
    for m in re.finditer(r"(?:const|let|var) ([^=;\n]+)=\s*" + RQ + r"(?:\.(\w+))?", T):
        for n in re.findall(r"\w+", re.sub(r"\w+\s*:", "", m[1])): im[n] = m[2]
    for m in re.finditer("['\"]?key['\"]?: " + Q + r"(\w+)" + Q + r"([^\n]*)", T):
        r = re.search(RQ, m[2]); b = re.search(r"['\"]?build['\"]?: (?:\(\) => )?(\w+)", m[2])
        if r: ptr[(os.path.basename(f)[:-3], m[1])] = r[1]
        elif b and b[1] in im: ptr[(os.path.basename(f)[:-3], m[1])] = im[b[1]]
used = set(ptr.values()); loose = [os.path.basename(x)[:-3] for x in sorted(new) if x.endswith('.js') and os.path.basename(x)[:-3] not in used and not os.path.basename(x).startswith(('kit_', 'keeper', 'hero_', 'folk'))]
for k in E:
    p = R + f'data/rigs_li/{k}.json'
    if not os.path.exists(p): out[k] = dict(state='NO RIG'); continue
    j = json.load(open(p)); d = j['source'].replace('rig/', '', 1); mod, lst, key = mp.get(d, ['?'] * 3); f = ptr.get((os.path.basename(mod), key)); sc = f'art/party/worlds/{f}.js' if f else None
    pic = max(last(f'data/rigs_li/{k}.json'), last(f'assets/art/rigs_li/{k}'))
    st = 'old' if not (sc and sc in new) else 'done' if pic >= last(sc) - 60 else 'render'
    out[k] = dict(state=st, module=mod, key=key, script=sc, tier=E[k].get('tier'))
if '--json' in sys.argv: json.dump(out, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)
by = {}
for k, v in out.items(): by.setdefault(v.get('module', '?'), []).append((v['state'], k))
for m in sorted(by):
    print(m); [print('   ', st + ':', len(L), ' '.join(sorted(L))) for st in ('done', 'render', 'old', 'NO RIG') if (L := [k for a, k in by[m] if a == st])]
from collections import Counter; print(Counter(v['state'] for v in out.values()))
print('new scripts no entry points at:', ' '.join(loose))
