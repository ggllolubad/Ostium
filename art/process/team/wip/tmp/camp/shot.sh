#!/bin/bash
# shot.sh <out> <cases...> : no import (already done)
o=$1; shift; mkdir -p $o
cd /home/claude/ostium; for f in scripts/camp_*.gd scripts/run_ui.gd shaders/camp_*.gdshader tests/camp_*.gd data/camp.json; do cmp -s $f /home/claude/play/$f || cp -p $f /home/claude/play/$f; done
cd /home/claude/play; timeout 580 /home/claude/team/r --godot xvfb-run -a -s "-screen 0 2560x1600x24" /home/claude/godot/Godot_v4.3-stable_linux.x86_64 --path . --rendering-driver ${RD:-opengl3} --script res://tests/camp_shot.gd -- $o "$@" --camp 2>&1 | grep -vE "^$|WARNING|status < 0" | grep -E "saved|ERROR|rror|at: .*gd" | head -40
