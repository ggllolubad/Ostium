#!/bin/bash
# t.sh test [args]: a headless test in my own copy
G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64; cd /home/claude/team/tmp/items/play
timeout ${T:-500} /home/claude/team/r --godot $G --headless --path . --script res://tests/$1.gd -- "${@:2}" > /tmp/items_$1.log 2>&1; echo "rc $?"; grep -E "FAIL |SCRIPT ERROR|Parse Error|  at: |^ok .*new|OK|passed|failed" /tmp/items_$1.log | cut -c1-330 | head -${N:-30}
