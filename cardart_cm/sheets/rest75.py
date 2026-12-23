import sys,os,glob,json
sys.path.insert(0,'/home/claude/cardart_cm/sheets/audit')
from state import *
ids=[i for i in cd if i not in nc and i not in night]
R='/home/claude/cardart_cm/party/cards/rd/cards_'
for i in ids:
    f=[(os.path.basename(os.path.dirname(p))[6:],os.path.islink(p)) for p in glob.glob(R+'*/'+i+'__hy.js')]
    f=[b for b,l in f if b not in('t1','pr')]
    print(i,cd[i]['name'],'|',','.join(f),'|','lc' if i in lc else '')
