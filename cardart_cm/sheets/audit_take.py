#!/usr/bin/env python3
# audit_take.py <serious file no> <set>...: read sheets/audit_q<set>.md with its key into audit_bar.tsv; write SERIOUS and RESTAGE to sheets/live_repairs<no>.md
import json,re,collections,sys
p='/home/claude/cardart_cm/sheets/';out=open(p+'audit_bar.tsv','a');cn=collections.Counter();bad=[]
for n in sys.argv[2:]:
    K={int(a):b for a,b in json.load(open(f'{p}audit_q{n}_key.json')).items()}
    for m in re.finditer(r'(?ms)^(\d+)\. \*\*(.+?)\*\*\s*-\s*(.*?)(?=^\d+\. \*\*|^#|\Z)',open(f'{p}audit_q{n}.md').read()):
        i=K[int(m[1])];t=' '.join(m[3].split());c=re.match(r'[A-Z]+',t)[0];cn[c]+=1;out.write(f'{i}\t{c}\t{t}\n')
        if c in('SERIOUS','RESTAGE'): bad.append((i,m[2],t))
print(cn);f=open(f'{p}live_repairs{sys.argv[1]}.md','w');f.write('# Live cards, SERIOUS and RESTAGE from the audit. Rules as live_repairs.md.\n');[f.write(f'{i} | ({a}) {t}\n') for i,a,t in bad];f.close();print(open(f.name).read())
