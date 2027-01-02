#!/bin/bash
# v.sh <foe> <clip> <moments> <x0,y0,x1,y1 in rig px> <scale> <name> : one clip large, any part of the picture -> $DESK/p/<name>.png   (COLS=4 for the number in a row)
source "$(dirname "$0")/desk.sh"; python3 tools/anim/pose.py "$DESK/p/$6.png" "$1" "foe_$1" "$2" "$3" "$4" "$5"
