#!/bin/bash
# shoot.sh <out> <WxH> shops...  (needs the files already in /home/claude/play)
cp /home/claude/ostium/tests/keeper_rooms.gd /home/claude/play/tests/; cd /home/claude/play; o=$1; z=$2; shift 2
timeout 550 /home/claude/team/r --godot xvfb-run -a -s "-screen 0 ${z}x24" /home/claude/godot/Godot_v4.3-stable_linux.x86_64 --path . --rendering-driver opengl3 --script res://tests/keeper_rooms.gd -- $o $z "$@" 2>&1 | grep -E "saved|PASS|ERROR" | head
