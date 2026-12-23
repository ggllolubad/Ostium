#!/usr/bin/env python3
# state.py: every card of the game against tonight's lists: clean (night_clean, live_clean, hx_clean), reviewed-not-clean, never seen tonight
import re,glob,json,os
S='/home/claude/cardart_cm/sheets/'
cd=json.load(open('/home/claude/ostium/data/cards.json'));cd=cd if isinstance(cd,dict) and 'cards' not in cd else {x['id']:x for x in cd['cards']}
base=lambda v:v.split(':')[-1].split('@')[0]
R=lambda f:set(base(x) for l in open(S+f) for x in l.replace(',',' ').split() if re.match(r'^[a-z_:@0-9]+$',x)) if os.path.exists(S+f) else set()
nc=R('night_clean.txt');lc=R('live_clean.txt')|R('hx_clean.txt')
rev={}
for f in glob.glob(S+'m*_repairs.md'):
    n=int(re.search(r'm(\d+)_',f).group(1))
    for i,m in re.findall(r'^- (\d+): (\S+)',open(f).read(),re.M):
        rev.setdefault(base(m),[]).append(n)
night={k for k,v in rev.items() if max(v)>=55}
if __name__=='__main__':
    ids=[k for k in cd]
    print('cards',len(ids),'night clean',len(nc&set(ids)),'older clean lists',len((lc-nc)&set(ids)),'open tonight',len((night-nc)&set(ids)))
    rest=[i for i in ids if i not in nc and i not in night]
    print('not seen tonight',len(rest))
    import collections
    print(collections.Counter((i.split('_')[0] if i.split('_')[0] in('al','bw','bm','du','el','or','ve','pv','w','aff','fl','t') else 'hx/sh')+(' lc' if i in lc else '') for i in rest))
    bg=[l.split()[0] for l in open(S+'blank_bg.txt') if l.strip()]
    print('blank bg not seen tonight',*[b for b in bg if b in rest])
