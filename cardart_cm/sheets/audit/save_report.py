#!/usr/bin/env python3
"""save_report.py <round> <agent task .output> : keeps a reviewer's report with the picture key as sheets/<round>_repairs.md"""
import json,sys
r,f=sys.argv[1:3];key=json.load(open(f'/tmp/bl_key_{r}.json'));best=''
def walk(o):
    global best
    if isinstance(o,str):
        if f'Round {r}' in o[:200] and len(o)>800: best=o
    elif isinstance(o,dict): [walk(v) for v in o.values()]
    elif isinstance(o,list): [walk(v) for v in o]
for l in open(f):
    try: walk(json.loads(l))
    except Exception: pass
key=key if isinstance(key,dict) else dict(enumerate(key,1))
open(f'sheets/{r}_repairs.md','w').write(f'# Review {r}\n'+'\n'.join(f'- {a}: {b}' for a,b in key.items())+'\n\n'+best)
print(len(best),key)
