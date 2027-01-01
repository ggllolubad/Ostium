#!/bin/bash
# states.sh <id> <scale> "x0 y0 x1 y1" <out.png> <state> [<state> ...] : several states of one event side by side, the window in stage px. state: - for before, else the part that is gone.
#   bash kit2/states.sh pilgrim_corpse 1.1 "300 120 1600 1000" /tmp/j.png - hand pack rites        the main tool while a scene is mended: change the script, run this, look
K=$(cd "$(dirname "$0")" && pwd); id=$1; sc=$2; b=$3; o=$4; shift 4; T=$(mktemp -d); F=()
for g in "$@"; do f=$T/${#F[@]}.png; bash $K/crop_stage.sh $id "${g/#-/}" $sc "$b" $f 2>&1 | grep -v inked | head -5; F+=($f); done
python3 $K/beside.py "$o" "${F[@]}"; rm -rf $T
