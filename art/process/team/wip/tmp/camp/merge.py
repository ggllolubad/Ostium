import json,shutil,glob,os
R='/home/claude/ostium/'; D=R+'assets/art/camp/set/'; T=json.load(open(D+'set.json'))
for s in ('campset2','campset','campcarry'):
    p=R+'art/process/shots/'+s+'/'
    for f in glob.glob(p+'*.webp'):
        q=D+os.path.basename(f)
        if not os.path.exists(q) or os.path.getmtime(f)>os.path.getmtime(q): shutil.copy2(f,q); print(os.path.basename(f),end=' ')
    T.update(json.load(open(p+'set.json')))
for k in ('satchel_shut',):
    T.pop(k,None)
    for e in ('.webp','_s.webp'):
        if os.path.exists(D+k+e): os.remove(D+k+e)
json.dump(T,open(D+'set.json','w'),separators=(',',':'),sort_keys=True)
