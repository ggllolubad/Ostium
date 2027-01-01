#!/bin/bash
# The Abbey's people large, on grey, side by side, each everything he has: waiting, small acts, the look at a guest, walking and turning.
#   OUT=<folder> bash tools/anim/film/abbey_close.sh <name> <columns> <rig> <rig> ...      e.g. abbey_keepers 4 ky_hild_room ky_wenna_room ky_godric_room ky_lucan_room
#   -> <name>.mp4 and <name>.txt: who stands in which cell (640 x 640, row by row) and the frame at which each of his clips begins
set -u
n=$1; c=$2; shift 2; cd "$(git rev-parse --show-toplevel)"
L=$(python3 - "$@" <<'P'
import json, os, sys
for k in sys.argv[1:]:
    b = k.replace("ky_", "").replace("folk_", "")
    p = f"data/motions/abbey_{b}.json"
    d = json.load(open(p if os.path.exists(p) else f"data/motions/abbey_{b.split('_')[0]}.json"))
    acts = [a for a in d if a.startswith("act_")]
    l = [f"idle*{d['idle']['dur']:.0f}"] + acts + (["stance:guest*5"] if "guest" in d else []) + (["walk*330", "round"] if "walk" in d else [])
    print(f"{k}={','.join(l)}", end=" ")
P
)
i=0; echo "cells of 640 x 640, $c to a row:" > "$OUT/$n.txt"; for k in "$@"; do echo "cell $i: $k" >> "$OUT/$n.txt"; i=$((i+1)); done
EACH=1 bash tools/anim/film/film.sh close "$n" "$c" 0 $L
grep "^begins " "$OUT/$n.log" >> "$OUT/$n.txt"
