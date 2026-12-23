#!/usr/bin/env python3
# fix_take.py <file no> <count>: next FIX cards of audit_bar.tsv that no repair list has yet -> sheets/live_repairs<no>.md
import sys,glob,re
p='/home/claude/cardart_cm/sheets/';used=set()
for f in glob.glob(p+'live_repairs*.md')+[p+'al_repairs.md']: used|=set(re.findall(r'(?m)^([a-z]+_\w+) \|',open(f).read()))
out=[]
BL=set(open(p+'blank_bg.txt').read().split())
# the never-redrawn sets have their own repair lists
for f in [p+x+'_pictures.md' for x in ('bw','du','hx')]: used|=set(re.findall(r'(?m)^([a-z]+_\w+) \|',open(f).read()))
for l in open(p+'audit_bar.tsv'):
    i,c,t=l.rstrip('\n').split('\t',2)
    if c=='FIX' and i not in used and i not in [o[0] for o in out]: out.append((i,t))
PREF=sys.argv[3].split(',') if len(sys.argv)>3 else None
if PREF: out=[o for o in out if o[0].split('_')[0] in PREF]
print(len(out),'left before this batch');out=out[:int(sys.argv[2])]
open(p+f'live_repairs{sys.argv[1]}.md','w').write('# Live cards, FIX from the audit (brief_fix.md has the rules; grep parts_fix1-5.js for helpers already made)\n'+''.join(f'{i} | '+('NO PLACE YET: draw one. ' if i in BL else '')+f'{t}\n' for i,t in out))
