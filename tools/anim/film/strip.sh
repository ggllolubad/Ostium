#!/bin/bash
# The moments of something short, 24 frames in two rows each, several pieces under one another. From the repository root:
#   bash tools/anim/film/strip.sh film.mp4 out.png <first frame>:<x0>:<x1> ...        e.g. for <name>_wards.mp4 the frames its log names: 50:620:930 169:130:440
# FROM=26 (where after the first frame it begins), Y="270 660"
f=$1; o=$2; shift 2; T=$(mktemp -d); Y=(${Y:-270 660}); a=${FROM:-26}; n=0; L=""
for s in "$@"; do IFS=: read -r k x0 x1 <<< "$s"; fr=""; for d in 0 3 6 8 10 12 14 16 18 21 24 27 30 33 36 39 42 45 48 50 52 54 56 58; do fr="$fr $((k - 1 + a + d))"; done
  python3 tools/anim/film/grid.py "$f" "$T/$n.png" 12 "$x0" "${Y[0]}" "$x1" "${Y[1]}" 0.62 $fr; L="$L $T/$n.png"; n=$((n + 1)); done
python3 -c "
import cv2, sys, numpy as np
a = [cv2.imread(f) for f in sys.argv[2:]]; w = max(x.shape[1] for x in a); cv2.imwrite(sys.argv[1], np.vstack([np.pad(x, ((0, 0), (0, w - x.shape[1]), (0, 0))) for x in a]))" "$o" $L; rm -rf "$T"
