#!/bin/bash
cd /home/claude/ostium/art/abbey_mock/ink3; export INK3_SPP=${SPP:-.4}
time /home/claude/team/r python3 /home/claude/team/tmp/rooms2/sc.py $1 look ${T:-0.0} /home/claude/team/tmp/rooms2/$2 $3 $4 $5 $6 $7 2>&1 | grep -v "^ .*s .*MB" | tail -8
