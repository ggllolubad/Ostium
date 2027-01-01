#!/bin/bash
# A close look at a piece of an event's picture, as the game will show it (scale 2.4 is the game's own; 5 for a hand):
#   bash kit2/crop.sh <id> "<gone: a part's name, or empty>" <scale> "x0 y0 x1 y1" <out.png>        x, y in 600x540 units
K=$(cd "$(dirname "$0")" && pwd); D=/tmp/crop/$1; mkdir -p $D; cd $K/../scenes
if [ ! -x $D/bin ] || [ -n "$(find $K . \( -name '*.h' -o -name "$1.cpp" \) -newer $D/bin)" ]; then g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp -I$K -o $D/bin $1.cpp 2>&1 | grep -E "error" | cut -c1-300 | head -6; [ "${PIPESTATUS[0]}" = 0 ] || { rm -f "$5"; exit 1; }; fi
cd $D; n=c_${2:-all}; EV_GONE=$2 ./bin $n $3 $4 >/dev/null; python3 $K/ink.py $n $5 $3 $(echo $4 | cut -d' ' -f1,2); rm -f $n.*
