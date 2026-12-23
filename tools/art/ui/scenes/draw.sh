#!/bin/bash
# draw.sh <scene> <scale> <out.png> [x0 y0 x1 y1]: a vignette built with the event kit (tools/art/events/kit2). Scale 1 = 640 x 400; the game's file is scale 2.4
H=$(cd "$(dirname "$0")" && pwd); K=$H/../../events/kit2; O=${EV_OUT:-/tmp/vignettes}; mkdir -p "$O"; s=$1; k=$2; out=$(realpath -m "$3"); shift 3
g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp -I"$K" -o "$O/$s.bin" "$H/$s.cpp" 2>&1 | grep -E "error|undefined" | head -12; [ "${PIPESTATUS[0]}" = 0 ] || exit 1
cd "$O" && export OMP_NUM_THREADS=${OMP_NUM_THREADS:-2} && ./"$s.bin" "$s" "$k" "$@" && python3 "$K/ink.py" "$s" "$out" "$k" $1 $2
