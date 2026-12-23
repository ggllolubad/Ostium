#!/usr/bin/env python3
"""Hand merge for rigs the 4K chat stored denser while I was redrawing them (commit 62aceb21f: the OLD drawing, same numbers).
merge_ship.py "msg" rigkey... -- path...   Goes ahead only if every upstream change to those paths is that commit or one of ours;
anything else stops. Same clone, lock and branch as `ship`."""
import sys,subprocess as s,shutil,os,fcntl
W='/home/claude/ostium/';P='/home/claude/push/';SEEN={'62aceb21f'}
msg=sys.argv[1];a=sys.argv[2:];i=a.index('--') if '--' in a else len(a);keys,paths=a[:i],a[i+1:]
paths+= [q for k in keys for q in (f'assets/art/rigs_li/{k}',f'data/rigs_li/{k}.json')]
g=lambda *c:s.run(['git','-C',P,*c],text=True,capture_output=True)
with open('/home/claude/team/slots/push','w') as L:
    fcntl.flock(L,fcntl.LOCK_EX)
    g('checkout','-q','sharp-4k');g('reset','-q','--hard','HEAD')
    r=g('pull','--rebase','origin','sharp-4k')
    if r.returncode: sys.exit(r.stdout+r.stderr)
    base=open('/home/claude/team/base').read().strip();when=g('show','-s','--format=%cI',base).stdout.strip();mine=set(open('/home/claude/team/shipped').read().split())
    for p in paths:
        for f in g('diff','--name-only',base,'HEAD','--',p).stdout.split():
            if f in mine: continue
            c=set(g('log','--no-merges','--format=%h',f'--since={when}',f'{base}..HEAD','--',f).stdout.split())   # (the clone is shallow at base: older history shows up without the date)
            if not all(x[:9] in SEEN for x in c): sys.exit(f'STOP {f}: {c}')
    for p in paths:
        S,D=W+p,P+p
        if os.path.isdir(S):
            have=set(os.listdir(S))
            for f in os.listdir(D) if os.path.isdir(D) else []:
                b=f[:-7] if f.endswith('.import') else f
                if b not in have: os.remove(os.path.join(D,f))
            shutil.copytree(S,D,dirs_exist_ok=True)
        elif os.path.exists(S): os.makedirs(os.path.dirname(D),exist_ok=True);shutil.copy2(S,D)
        g('add','-A','--',p)
    ch=g('diff','--cached','--name-only').stdout.split()
    if not ch: sys.exit('nothing changed')
    r=g('commit','-q','-m',msg);print(r.stdout,r.stderr)
    for t in range(4):
        r=g('push','origin','HEAD:sharp-4k')
        if r.returncode==0: break
        g('pull','--rebase','origin','sharp-4k')
    if r.returncode: sys.exit('PUSH FAILED '+r.stderr)
    open('/home/claude/team/shipped','a').write('\n'.join(ch)+'\n');print('pushed',g('log','-1','--format=%h %s').stdout,len(ch),'files')
