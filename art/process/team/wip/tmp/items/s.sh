#!/bin/bash
# s.sh out cases...: import and shoot in my own copy
G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64; cd /home/claude/team/tmp/items/play; o=/home/claude/team/tmp/items/$1; shift; mkdir -p $o
[ -n "$NOIMP" ] || /home/claude/team/r --godot $G --headless --path . --import 2>&1 | grep -iE "error" | head -5
timeout 500 /home/claude/team/r --godot xvfb-run -a -s "-screen 0 ${SHOT_SIZE:-1920x1200}x24" $G --path . --rendering-driver opengl3 --script res://tests/new_gear_shot.gd -- $o "$@" 2>&1 | grep -vE "^$|WARNING|at: " | tail -12
