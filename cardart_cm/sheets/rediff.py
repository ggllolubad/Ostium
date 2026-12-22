# re.py id[@course]...: re-render each redone card from the source that shipped it; report diff vs live; before/after sheets
import json,os,subprocess,sys,collections
from PIL import Image,ImageDraw
import numpy as np
CM='/home/claude/cardart_cm';A='/home/claude/ostium/assets/art/cards/'
R=json.load(open(CM+'/ship_rerender.json'));P=json.load(open(CM+'/ship_passed.json'))
G=collections.defaultdict(list)
def B(i):
    p=R.get(i);
    if p and p.startswith('out/') and os.path.exists(f"{CM}/party/cards/rd/cards_{p.split('/')[1]}/{i}__hy.js"): return p.split('/')[1]
    if i in P: return P[i]
    if p: pass
    for D in 'al du bw hx or pv el elp vs ex ey cu cv'.split():
        if os.path.exists(f'{CM}/party/cards/rd/cards_{D}/{i}__hy.js'): return D
for a in sys.argv[2:]: G[B(a.split('@')[0])].append(a)
L=[]
for b,v in G.items():
    r=subprocess.run([CM+'/rb.sh',b]+v,capture_output=True,text=True,env=dict(os.environ,NODE_PATH='/home/claude/.npm-global/lib/node_modules'));print(b,[x for x in (r.stdout+r.stderr).splitlines() if 'FAIL' in x])
    for a in v:
        n=a.replace('@','_');p=f'{CM}/out/{b}/{n}.jpg'
        if os.path.exists(p):
            x=Image.open(p).convert('RGB');y=Image.open(A+n+'.jpg').convert('RGB');d=np.abs(np.asarray(x,int)-np.asarray(y,int)).max(2);L.append((n,b,round(float((d>24).mean()*100),2)))
print(L)
L=[l for l in L if l[2]>0.02]
for s in range(0,len(L),5):
    c=L[s:s+5];S=Image.new('RGB',(1130,len(c)*312),(20,20,20));D=ImageDraw.Draw(S)
    for j,(n,b,_) in enumerate(c):
        S.paste(Image.open(A+n+'.jpg').convert('RGB'),(0,j*312));S.paste(Image.open(f'{CM}/out/{b}/{n}.jpg').convert('RGB'),(568,j*312));D.text((5,j*312+3),n+' '+b,fill=(255,255,0))
    S.save(f'/tmp/pp/{sys.argv[1]}_{s//5}.jpg',quality=88)
print(len(L),'changed')
