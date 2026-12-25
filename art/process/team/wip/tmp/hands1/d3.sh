#!/bin/bash
# dr.sh out.jpg cell key[:box] ... : draft each figure's hands, two at a time, and a sheet
cd /home/claude/team/tmp/hands1; export NODE_PATH=$(npm root -g); O=$1; C=$2; shift 2; rm -rf d_$O; mkdir d_$O
printf '%s\n' "$@" | xargs -P 2 -I{} timeout 170 nice -n 5 node h3.js d_$O -$C {} 2>&1 | grep -v "^[a-z_]* fist" | cut -c1-230
python3 sheet.py $O $C $(ls d_$O/*.png)
