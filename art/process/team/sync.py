"""brings other chats' pushed changes into the work tree: only files nobody here has touched; lists the rest."""
import subprocess as s,os,shutil,fcntl,filecmp
W='/home/claude/ostium/';P='/home/claude/push/';T='/home/claude/team/'
g=lambda d,*c:s.run(['git','-C',d,*c],text=True,capture_output=True).stdout
with open(T+'slots/push','w') as L:
    fcntl.flock(L,fcntl.LOCK_EX)
    print(g(P,'pull','--rebase','origin','sharp-4k')[-80:])
    base=open(T+'base').read().strip();head=g(P,'rev-parse','HEAD').strip()
    ch=g(P,'diff','--name-only',base,head).split('\n')
    mine=set(open(T+'shipped').read().split())
    n=0;con=[]
    import hashlib
    tree={l.split('\t',1)[1]:l.split()[2] for l in g(P,'ls-tree','-r','-z',base).split('\0') if l}
    def h(f):
        d=open(f,'rb').read();return hashlib.sha1(b'blob %d\0'%len(d)+d).hexdigest()
    for f in filter(None,ch):
        if f in mine: 
            continue
        a,b=P+f,W+f
        if os.path.exists(a) and os.path.exists(b) and filecmp.cmp(a,b,False): continue
        # untouched here = same as the old base
        here=h(b) if os.path.exists(b) else None
        if here==tree.get(f):
            if os.path.exists(a): os.makedirs(os.path.dirname(b),exist_ok=True);shutil.copy2(a,b)
            elif here is not None: os.remove(b)
            n+=1
        else: con.append(f)
    open(T+'base','w').write(head)
    print('updated',n,'both changed:',len(con));print('\n'.join(con[:60]))
    # files we shipped that others changed after
    for f in sorted(mine):
        if f in ch and os.path.exists(P+f) and os.path.exists(W+f) and f.endswith(('.js','.gd','.py','.json')) and not filecmp.cmp(P+f,W+f,False): print('differs from work tree (ours newer?):',f)
