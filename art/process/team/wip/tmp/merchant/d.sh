#!/bin/bash
# d.sh view scale x0 y0 x1 y1 name  (env passes through)
export MK_D=/home/claude/team/tmp/merchant/mk/; cd /home/claude/ostium/tools/art/merchant; T=/home/claude/team/tmp/merchant
timeout 400 /home/claude/team/r python3 man.py $1 $2 $3 $4 $5 $6 $T/$7 2>&1 | tail -3; python3 $T/show.py $T/$7 $T/$7.jpg
