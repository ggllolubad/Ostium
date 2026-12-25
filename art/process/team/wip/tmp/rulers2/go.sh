#!/bin/bash
# go.sh name ids... : ship, draw front and four sides
n=$1; shift; cd /home/claude/ostium
python3 -m py_compile tools/art/items3d/rulers_a.py tools/art/items3d/rulers.py tools/art/items3d/rulers_b.py tools/art/items3d/sheet.py || exit 1
/home/claude/team/ship -m "The rulers' things in 3D, second half: $n

Patch-Note: none

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" tools/art/items3d/rulers_b.py tools/art/items3d/sheet.py $EXTRA 2>&1 | tail -3
/home/claude/team/render "cmd $n python3 tools/art/items3d/sheet.py /tmp/shots/$n --floor --px 3 --n 6 $*" "cmd ${n}r python3 tools/art/items3d/sheet.py /tmp/shots/${n}r --round --sides 4 --px 1.0 $*" 2>&1 | tail -3
