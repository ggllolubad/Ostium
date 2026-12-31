"""turns queue.txt into the job list of the art-render workflow"""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); J = []; seen = set()
for l in open(H + '/queue.txt'):
    l = l.split('#')[0].strip()
    if not l: continue
    w = l.split(); k = w[0]
    if k == 'cmd': name, c = w[1], l.split(None, 2)[2]
    elif k == 'room': name, c = f'room {w[1]}', f'python3 tools/art/rooms_fast.py {w[1]} 3.5'
    elif k == 'whole': name, c = f'whole {w[1]}', f'python3 tools/art/rooms_fast.py {w[1]} 3.5 && python3 tools/art/rooms_low.py {w[1]}'
    elif k == 'low': name, c = 'low ' + ' '.join(w[1:])[:60], f'python3 tools/art/rooms_low.py {" ".join(w[1:])}'
    elif k == 'figures': o = [x for x in w[1:] if x.startswith('--')]; name, c = 'figures ' + ' '.join(x for x in w[1:] if not x.startswith('-'))[:60], f'python3 tools/art/figures_dense.py --jobs 3 --redrawn {" ".join(w[1:])}'
    elif k == 'keepers': name, c = 'keepers ' + ' '.join(w[1:])[:60], f'python3 tools/art/keepers_dense.py {" ".join(w[1:])}'
    elif k == 'event': name, c = 'event ' + ' '.join(w[1:])[:60], f'tools/art/events/kit2/final {" ".join(w[1:])}'
    elif k == 'look': name, c = 'look ' + ' '.join(w[1:])[:60], f'bash art/process/render/look.sh {" ".join(w[1:])}'
    else: raise SystemExit('queue.txt: no such kind: ' + l)
    name = re.sub(r'[^A-Za-z0-9_. -]', '-', name).strip(); assert name not in seen, 'twice: ' + name; seen.add(name)
    J.append(dict(name=name, slug=re.sub(r'[^A-Za-z0-9_-]+', '-', name)[:80], kind=k, cmd=c))
assert len(J) <= 256, 'GitHub takes 256 jobs a run'
print('jobs=' + json.dumps(J)); print('any=' + ('yes' if J else 'no'))
