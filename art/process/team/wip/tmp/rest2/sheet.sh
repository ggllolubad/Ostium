#!/bin/bash
# sheet.sh scale crop file:key ... -> m.jpg
T=/home/claude/team/tmp/rest2; S=$1; C=$2; shift 2; n=0; for a in "$@"; do $T/d.sh ${a%%:*} ${a##*:} q$n $S $C >/dev/null; n=$((n+1)); done
python3 - $n <<'P'
import sys
from PIL import Image
n=int(sys.argv[1]);T='/home/claude/team/tmp/rest2/';I=[Image.open(T+f'q{i}.jpg') for i in range(n)];w,h=I[0].size;S=Image.new('RGB',(w*2+6,(h+6)*((n+1)//2)))
for i,m in enumerate(I):S.paste(m,((i%2)*(w+6),(i//2)*(h+6)))
S.save(T+'m.jpg',quality=92);print(S.size)
P
