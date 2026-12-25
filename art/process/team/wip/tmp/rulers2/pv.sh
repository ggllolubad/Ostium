#!/bin/bash
python3 -m py_compile /home/claude/ostium/tools/art/items3d/rulers_b.py || exit 1
o=$1; shift; timeout 115 /home/claude/team/r --quick env OMP_NUM_THREADS=1 python3 /home/claude/team/tmp/rulers2/pv.py /home/claude/team/tmp/rulers2/$o.jpg "$@" 2>&1 | tail -30 | cut -c1-600
