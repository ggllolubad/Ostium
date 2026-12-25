import os,re
R='/home/claude/ostium/assets/art/hub/tables/'
A,S=R+'almonry/',R+'scriptorium/'
for d,_,fs in os.walk(S):
    for f in fs:
        if not f.endswith(('.webp','.png')): continue
        p=os.path.join(d,f); q=p+'.import'
        if os.path.exists(q): continue
        a=A+os.path.relpath(p,S)+'.import'
        if not os.path.exists(a): print('no model for',f); continue
        s=open(a).read(); s=s.replace('tables/almonry/','tables/scriptorium/'); s=re.sub(r'uid=.*\n','',s); s=re.sub(r'path(\.\w+)?=.*\n','',s); s=re.sub(r'dest_files=.*\n','',s)
        open(q,'w').write(s)
