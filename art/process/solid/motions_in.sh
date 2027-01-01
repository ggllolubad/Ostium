#!/bin/bash
# Solid figures in ANOTHER copy of the game that has other motions (the animation branch), every motion on one sheet a figure.
#   motions_in.sh <game copy> <out dir> <rig key> ...
# Only the figures go over (drawings, json, shader); the copy keeps its own motions. look.sh would bring this branch's motions along.
# Counts what differs after copying: it must say 0 for each figure, or the sheets show a man with pieces missing (happened 2026-12-31).
R=$(cd "$(dirname "$0")/../../.." && pwd); C=$(cd "$1" && pwd); O=$(mkdir -p "$2"; cd "$2" && pwd); shift 2; G=${GODOT:-~/godot/Godot_v4.3-stable_linux.x86_64}
exec 9>/tmp/look.lock; flock 9
for k in "$@"; do d=$C/assets/art/rigs_li/$k; rm -rf "$d"; cp -r "$R/assets/art/rigs_li/$k" "$d"; cp "$R/data/rigs_li/$k.json" "$C/data/rigs_li/"; done
cp "$R/shaders/rig_solid.gdshader" "$C/shaders/"; cd "$C"
for i in 1 2; do $G --headless --path . --import > /tmp/motions_in.log 2>&1; done
for k in "$@"; do echo "$k differs: $(diff -rq -x '*.import' "$R/assets/art/rigs_li/$k" "assets/art/rigs_li/$k" | wc -l)"; done
SIDE=hero SHOT_SIZE=1920x1200 timeout 900 xvfb-run -a -s "-screen 0 1920x1200x24" $G --path . --resolution 1920x1200 --rendering-driver opengl3 --script res://tests/foe_strip.gd -- "$O" "$@" 2>&1 | grep -i "script err\|saved\|NO MOTION"
