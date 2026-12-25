#!/bin/bash
# d.sh room...  rough at home
export TMPDIR=/home/claude/team/tmp/floors/t OMP_NUM_THREADS=2; mkdir -p $TMPDIR
cd /home/claude/ostium; /home/claude/team/r python3 tools/art/spoils_floors.py --draft --rays .22 --out /home/claude/team/tmp/floors/dr "$@" 2>&1 | tail -8 | cut -c1-400
