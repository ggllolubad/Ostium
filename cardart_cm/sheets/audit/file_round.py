#!/usr/bin/env python3
# file_round.py mNN: turns sheets/mNN_report.md + key into mNN_repairs.md (B:id before each number block) and appends the CLEAN ids to sheets/night_clean.txt
import sys,json,re,os
CM='/home/claude/cardart_cm/sheets/'; r=sys.argv[1]; key=json.load(open(f'/tmp/bl_key_{r}.json')); t=open(CM+r+'_report.md').read()
m=re.search(r'CLEAN\W*?:\W*([\d, and–-]*)',t); nums=re.findall(r'\d+',m.group(1)) if m else []
clean=[key[n] for n in nums]
p=CM+'night_clean.txt'; have=open(p).read().split() if os.path.exists(p) else []
open(p,'a').write(''.join(c+'\n' for c in clean if c not in have))
open(CM+r+'_repairs.md','w').write(f'# Review {r}\n'+'\n'.join(f'- {a}: {b}' for a,b in key.items())+'\n\n'+t); os.remove(CM+r+'_report.md')
print('CLEAN',*clean); print('NOT', *[v for k,v in key.items() if k not in nums])
