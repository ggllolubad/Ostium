#!/bin/bash
# poke_all.sh <out dir> [id ...] : poke.py on every event (or those named), one text file each; an event that has its file already is left out, so it can be stopped and started again. About 50 seconds an event.
# Afterwards:  cat <out dir>/*.txt | grep -v " 0 places"      straw in straw and hair in hair are nothing; look at the others with crop_stage.sh
K=$(cd "$(dirname "$0")" && pwd); O=$1; shift; mkdir -p "$O"; cd "$K/.."; L=("$@"); [ $# -gt 0 ] || L=($(ls places | sed 's/.json//'))
for i in "${L[@]}"; do [ -f "$O/$i.txt" ] && continue; python3 kit2/poke.py $i 1.6 > "$O/$i.t" 2>&1; mv "$O/$i.t" "$O/$i.txt"; done
