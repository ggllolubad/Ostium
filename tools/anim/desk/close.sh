#!/bin/bash
# close.sh <name> foe foe foe foe : every own clip of each (up to five), one after another, 1000 px wide each, on grey -> $DESK/films/<name>.mp4; prints time, name, pictures, script errors
source "$(dirname "$0")/desk.sh"; n=$1; shift; a=(); export CELL=${CELL:-1000}
for k in "$@"; do a+=("$k=idle*0.5,$(python3 -c "import json;print(','.join(dict.fromkeys(json.load(open('data/motions/foe_$k.json'))['intents'].values())))")"); done
OUT=$DESK/films timeout 1500 bash tools/anim/film/film.sh close $n ${#a[@]} 300 "${a[@]}" > $DESK/films/$n.out 2>&1
echo "$(date +%T) $n $(ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 $DESK/films/$n.mp4) $(grep -c 'SCRIPT ERROR' $DESK/films/$n.log)"
