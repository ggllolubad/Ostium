#!/usr/bin/env python3
# prune.py: after a group is pushed, delete the 1120 px PNG renders of cards already in the game (the repo holds the
# shipped jpg; the card source re-renders it). Keeps every PNG a cheat sheet / task file names as a reference.
import json, os, re, glob
CM = os.path.dirname(os.path.abspath(__file__)); G = '/home/claude/ostium'
keep = set()
for f in glob.glob(f'{CM}/cheat/*.md') + [f'{CM}/AGENT_TASK.md', f'{CM}/ART_METHOD.md']:
    keep |= set(re.findall(r'(\w+)\.png', open(f).read()))
shipped = set(json.load(open(f'{CM}/ship_passed_paths.json')))
shipped |= set(open(f'{CM}/ship_newids.txt').read().split())
shipped |= set(json.load(open(f'{CM}/ship_rerender.json')))   # re-renders and new redraws shipped since Dec 17
freed = n = 0
for p in glob.glob(f'{CM}/out/*/_full/*.png'):
    k = os.path.basename(p)[:-4]
    if os.path.getmtime(p) > __import__('time').time() - 3 * 3600: continue   # still under review
    if k in keep or (k not in shipped and '/out/r2/' not in p): continue
    freed += os.path.getsize(p); n += 1; os.remove(p)
print(f'deleted {n} PNGs, freed {freed/1e6:.0f} MB; kept {len(keep)} reference names')
