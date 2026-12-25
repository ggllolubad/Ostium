#!/bin/bash
# g.sh <outdir> args... : the shot script again without the import (nothing new to import)
while true; do for i in 1 2; do exec 6>/home/claude/team/slots/shot$i; flock -n 6 && break 2; done; sleep 1; done
cp /home/claude/ostium/tests/held_weapon_shot.gd /home/claude/play/tests/; cd /home/claude/play
timeout 580 /home/claude/team/r --godot xvfb-run -a -s "-screen 0 1920x1200x24" /home/claude/godot/Godot_v4.3-stable_linux.x86_64 --path . --rendering-driver opengl3 --fixed-fps 60 --script res://tests/held_weapon_shot.gd -- "$@" 2>&1 | grep -E "saved|SCRIPT|bulwark|res://" | tail -12
