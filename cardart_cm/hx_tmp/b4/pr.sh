#!/bin/bash
# probe: pr.sh <card id> [crop x0 y0 x1 y1]  -> b4/p.jpg (full, q85), b4/c.jpg (crop), b4/s.png (117 px x3)
CM=/home/claude/cardart_cm; B=$CM/hx_tmp/b4
cd $CM && HXDBG=1 node hx_tmp/q.js party/cards/rd/cards_hx/$1__hy.js $B/p.png 2>&1 | grep -v "^\s*$" | tail -4
python3 - "$B" "${@:2}" <<'P'
import sys; from PIL import Image
B=sys.argv[1]; im=Image.open(B+'/p.png').convert('RGB'); im.save(B+'/p.jpg',quality=85)
if len(sys.argv)>5: x0,y0,x1,y1=map(int,sys.argv[2:6]); im.crop((x0,y0,x1,y1)).save(B+'/c.jpg',quality=90)
im.resize((117,64),Image.LANCZOS).resize((351,192),Image.NEAREST).save(B+'/s.png')
P
rm -f $B/p.png
