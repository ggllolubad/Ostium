#!/bin/bash
# A hero and his three paths side by side, large, every clip they have: OUT=<folder> tools/anim/film/calling.sh <hero> [clip,clip,...]      -> close_<hero>.mp4 and .txt (when each clip begins)
set -u
h=$1; cd "$(git rev-parse --show-toplevel)"
L=${2:-$(python3 -c "
import json; d=json.load(open('data/motions/hero_$h.json'))
k=[a for a,v in d.items() if isinstance(v,dict) and 'keys' in v]
acts=[a for a in k if a.startswith('act_')]; import glob
if any('act_own' in json.load(open(f)) for f in glob.glob('data/motions/hero_${h}__*.json')): acts.append('act_own')
st=[a for a in ('attack','guard','cast') if d.get('life',{}).get('stance',{}).get(a)]; st=[a for a in ('attack','guard','cast') if d.get('life',{}).get('stance',{}).get(a)]
rest=[a for a in k if a not in acts and a[:7]!='stance_' and a not in ['idle','idle_dd','hit','hit_heavy','death','step']]
print(','.join([f'idle*{d[\"idle\"][\"dur\"]:.0f}']+acts+[f'stance:{a}*2.5' for a in st]+rest+['hit_light','hit_heavy','shift*220','shift*-220','death']))")}
R=$(ls -d assets/art/rigs_li/${h}__* | xargs -n1 basename | sed "s/$/=$L/" | tr '\n' ' ')
echo "left to right: $h $(ls -d assets/art/rigs_li/${h}__* | xargs -n1 basename | tr '\n' ' ')" > "$OUT/close_$h.txt"
TIMES=1 bash tools/anim/film/film.sh close close_$h 4 300 "$h=$L" $R
grep "^clip " "$OUT/close_$h.log" >> "$OUT/close_$h.txt"
