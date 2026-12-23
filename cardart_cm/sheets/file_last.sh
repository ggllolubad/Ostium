#!/bin/bash
# file_last.sh m215 m216 ... : files last-look rounds and prints their FIX rows with card ids
cd /home/claude/cardart_cm
for r in "$@"; do [ -f sheets/${r}_report.md ] || { echo "$r: no report"; continue; }; python3 sheets/audit/file_round.py $r >/dev/null; python3 - $r <<'P'
import sys,re
r=sys.argv[1];t=open(f'/home/claude/cardart_cm/sheets/{r}_repairs.md').read();key=dict(re.findall(r'^- (\d+): (\S+)',t,re.M))
b=t.split('FIX:',1)[1];h=b.split('\n')[0];print(f'## {r} FIX'+h,*[f'{x}={key.get(x)}' for x in re.findall(r'\d+',h)]);print(b.split('\n',1)[1].strip())
P
done
