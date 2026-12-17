#!/bin/bash
# render round 2 cards and make a sheet of their full-size renders at half size
CM=/home/claude/cardart_cm
cd $CM/party/cards/rd && RD_HAND_DIR=cards_r2 RD_OUT=$CM/out/r2 node render_all.js "$@" 2>&1 | grep -v "^  HY" | grep -i "warn\|error\|Error" 
python3 - "$@" <<'PY'
import sys
from PIL import Image
CM='/home/claude/cardart_cm'
import os
ids=[k for k in sys.argv[1:] if os.path.exists(f"{CM}/out/{OUT}/_full/{k}.png")]; cols=1 if len(ids)==1 else 2
sc=1 if len(ids)==1 else 0.5
W,H=int(1120*sc),int(612*sc)
im=Image.new('RGB',(cols*W+(cols-1)*8,((len(ids)+cols-1)//cols)*(H+8)),'white')
for i,k in enumerate(ids): im.paste(Image.open(f'{CM}/out/r2/_full/{k}.png').convert('RGB').resize((W,H)),((i%cols)*(W+8),(i//cols)*(H+8)))
im.save(CM+'/v.jpg',quality=90)
PY
grep -h "" $CM/out/r2/warn.tsv 2>/dev/null | tail -5
