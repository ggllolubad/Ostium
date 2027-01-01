#!/bin/bash
# gen.sh foe ... : writes each motion set again by the generator that holds it, then the hands on the hafts
source "$(dirname "$0")/desk.sh"
for f in tools/anim/revamp_*.py; do k=""; for x in "$@"; do grep -q "^def $x(" $f && k="$k $x"; done; [ -n "$k" ] && python3 $f $k 2>&1 | grep -v "^wrote\|^reach"; done
godot --headless --path . --script res://tests/bake_holds.gd 2>&1 | tail -1
godot --headless --path . --script res://tests/blow_check.gd -- "$@" 2>&1 | grep "^FLOOR\|^FLOAT\|^FACE\|^HAFT\|^CUE\|SCRIPT"
