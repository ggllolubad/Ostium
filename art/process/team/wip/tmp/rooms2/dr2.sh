#!/bin/bash
cd /home/claude/ostium/art/abbey_mock/ink3; export INK3_SPP=${SPP:-.5}
/home/claude/team/r python3 table_$1.py look ${T:-1.0} /home/claude/team/tmp/rooms2/$2 $3 $4 $5 $6 $7 2>&1 | grep -iE "error|Trace|File|^/" | tail -5
