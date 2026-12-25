#!/bin/bash
# sh.sh <out> <WxH> <driver> : shots from the game (SHOTS chooses), nothing imported
G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64
while true; do for i in 1 2; do exec 6>/home/claude/team/slots/shot$i; flock -n 6 && break 2; done; sleep 1; done
cd /home/claude/play; rm -rf /home/claude/team/shots/shrine/$1; timeout 1500 /home/claude/team/r --godot xvfb-run -a -s "-screen 0 ${2}x24" $G --path . --rendering-driver $3 --script res://tests/shrine_shot.gd -- /home/claude/team/shots/shrine/$1 stills $2 2>&1 | grep -E "ERROR|saved|Error" | grep -v "ERR_CANT_OPEN" | tail -${N:-12}
