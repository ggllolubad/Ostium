#!/bin/bash
# render cards of a batch (cards_<B> -> out/<B>) and make a contact sheet of their full renders: rb.sh <B> id...
B=$1; shift
CM=/home/claude/cardart_cm
mkdir -p $CM/out/$B; : > $CM/out/$B/warn.tsv
cd $CM/party/cards/rd && RD_HAND_DIR=cards_$B RD_OUT=$CM/out/$B node render_all.js "$@" 2>&1 | grep -v "^  HY" | grep -i "fail\|error"
python3 - "$B" "$@" <<'PY'
import sys, os
from PIL import Image
CM='/home/claude/cardart_cm'
B=sys.argv[1]; ids=[k for k in (a.replace('@','_') for a in sys.argv[2:]) if os.path.exists(f'{CM}/out/{B}/_full/{k}.png')]
cols=1 if len(ids)==1 else 2; sc=1 if len(ids)==1 else 0.5
W,H=int(1120*sc),int(612*sc)
im=Image.new('RGB',(cols*W+(cols-1)*8,max(1,(len(ids)+cols-1)//cols)*(H+8)),'white')
for i,k in enumerate(ids): im.paste(Image.open(f'{CM}/out/{B}/_full/{k}.png').convert('RGB').resize((W,H)),((i%cols)*(W+8),(i//cols)*(H+8)))
im.save(f'{CM}/v_{B}.jpg',quality=90)
PY
rm -f $CM/out/$B/_full/*.svg   # the svg sources are large (embedded images) and nothing reads them
cat $CM/out/$B/warn.tsv
