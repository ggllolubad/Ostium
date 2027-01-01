#!/bin/bash
# crop_stage.sh <id> "<gone: part names, or empty>" <scale> "x0 y0 x1 y1" <out.png> : a close look at a piece of an event's picture, the window in STAGE pixels (1600 x 1000, as the reviewers give them).
# scale 1 to 1.5 to judge, 2.4 is the game's own. 10 to 60 seconds. (crop.sh is the same in the scene's own units.)
E=$(cd "$(dirname "$0")/.." && pwd)
b=$(python3 - "$E/places/$1.json" $4 <<'P'
import json,sys
cx,cy,h=json.load(open(sys.argv[1]))['view'];U=h/1000;a=list(map(float,sys.argv[2:6]));print(cx+(a[0]-800)*U,cy+(a[1]-500)*U,cx+(a[2]-800)*U,cy+(a[3]-500)*U)
P
)
bash "$E/kit2/crop.sh" $1 "$2" $3 "$b" "$(realpath -m "$5")"
