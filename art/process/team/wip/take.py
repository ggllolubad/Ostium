# take.py key ...: a figure's GitHub final put together whole: the branch's files, then the newest hand-over commit that holds the figure laid over them
# (a hand-over holds only the files that CHANGED; if you have cut the figure locally in between, the unchanged ones in your work tree are your drafts)
import subprocess as s,sys,os,shutil,json
R='/home/claude/ostium/';P='/home/claude/push/'
g=lambda *c:s.run(['git','-C',R,*c],capture_output=True,check=True).stdout
cs=[l.split(' ',2) for l in g('log','--format=%H %ct %s','refs/art-fetch/hand').decode().splitlines()]
for k in sys.argv[1:]:
    for c,t,n in cs:
        if n.startswith('look') or k not in n: continue
        F=[x for x in g('ls-tree','-r','-z','--name-only',c).decode().split('\0') if x]
        if f'data/rigs_li/{k}.json' in F or any(x.startswith(f'assets/art/rigs_li/{k}/') for x in F): break
    else: print(k,'NO FINAL');continue
    D=R+f'assets/art/rigs_li/{k}/';S=P+f'assets/art/rigs_li/{k}/'
    for x in os.listdir(D):
        if not x.endswith('.import'): os.remove(D+x)
    for x in os.listdir(S): shutil.copy2(S+x,D+x)
    shutil.copy2(P+f'data/rigs_li/{k}.json',R+f'data/rigs_li/{k}.json')
    for x in F:
        if x=='REMOVED.txt':
            for q in g('cat-file','blob',f'{c}:{x}').decode().split('\n'):
                if q.startswith((f'assets/art/rigs_li/{k}/',)) and os.path.exists(R+q): os.remove(R+q)
        elif x.startswith(f'assets/art/rigs_li/{k}/') or x==f'data/rigs_li/{k}.json': open(R+x,'wb').write(g('cat-file','blob',f'{c}:{x}'))
    d=json.load(open(R+f'data/rigs_li/{k}.json'));miss=[l['name'] for l in d['layers'] if not os.path.exists(D+l['name']+'.webp')]
    print(k,n,t,'px',d.get('px'),len(d['layers']),'layers','MISSING '+str(miss) if miss else 'whole')
