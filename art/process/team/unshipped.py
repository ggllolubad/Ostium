import os,filecmp,subprocess as s,sys
W='/home/claude/ostium/';P='/home/claude/push/'
L=s.run(['git','-C',W,'status','--porcelain','-z','-uall'],capture_output=True,text=True).stdout.split('\0')
o={}
for l in filter(None,L):
    f=l[3:]
    if f.endswith('.import') or 'process/shots' in f: continue
    a,b=os.path.exists(W+f),os.path.exists(P+f)
    if (a!=b) or (a and os.path.isfile(W+f) and not filecmp.cmp(W+f,P+f,False)): o.setdefault('/'.join(f.split('/')[:4]) if f.startswith('assets/art/rigs_li') else f,[]).append('new' if a and not b else 'gone' if b and not a else 'differs')
for k,v in sorted(o.items()): print(k,{x:v.count(x) for x in set(v)})
