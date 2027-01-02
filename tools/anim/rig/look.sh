#!/bin/bash
# A shader or several over a still, tried in seconds, and chosen steps of it on one picture. From the repository's root:
#   bash tools/anim/rig/look.sh <plan.json> <background.png> <out.png> <frames csv, e.g. 0,2,4,6,8,11> <how many in a row>
# The plan: see rig.sh fx; examples in tools/anim/rig/plans/. A background: any frame of a film (ffmpeg -ss 2 -i film.mp4 -frames:v 1 bg.png).
sed "s#@REPO@#$(git rev-parse --show-toplevel)#g" "$1" > /tmp/ostium_plan.json      # (pictures in a plan: @REPO@/assets/...)
bash tools/anim/rig/rig.sh fx /tmp/ostium_plan.json "$2" 12 | grep -v -i "alsa\|made"
python3 - "$3" "$4" "$5" <<'P'
import cv2,sys,numpy as np
im=[cv2.resize(cv2.imread(f'/tmp/ostium_rig/fx/{int(i):03d}.jpg'),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA) for i in sys.argv[2].split(',')]; n=int(sys.argv[3])
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(im[i:i+n]) for i in range(0,len(im),n)]))
P
