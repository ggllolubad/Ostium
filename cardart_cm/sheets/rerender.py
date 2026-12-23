#!/usr/bin/env python3
# rerender.py <folders|all> : renders every card of the folders anew into out2/ and compares with out/. Prints ids whose pictures differ (mean difference and share of changed pixels).
# A card listed here changed without its own source changing (a shared part or a figure): look at it, then copy the new picture over.
import os,subprocess,sys,glob
from PIL import Image,ImageChops,ImageStat
CM='/home/claude/cardart_cm/';fs=sys.argv[1:]
ALL='al bm bw du el hx or pv sh ve wo ex cu ey'.split();fs=ALL if fs==['all'] else fs
sys.path.insert(0,CM+'sheets/audit');import state
for b in fs:
    ks=[]
    for p in sorted(glob.glob(f'{CM}party/cards/rd/cards_{b}/*__hy.js')):
        k=os.path.basename(p)[:-7]
        if k not in state.cd: continue
        vs=[e for e in 'fire frost lightning water toxin void'.split() if os.path.exists(f'{CM}out/{b}/_full/{k}_{e}.png')] if b=='el' else []
        ks+=[f'{k}@{e}' for e in vs] or [k]
    todo=[k for k in ks if not os.path.exists(f'{CM}out2/{b}/_full/{k.replace("@","_")}.png')]
    print('##',b,len(ks),'to do',len(todo),flush=True)
    for i in range(0,len(todo),8):
        c=todo[i:i+8];env={**os.environ,'RD_SLOTS':'2','RD_HAND_DIR':'cards_'+b,'RD_OUT':CM+'out2/'+b};os.makedirs(CM+'out2/'+b+'/_full',exist_ok=True)
        subprocess.run(['node','render_all.js']+c,cwd=CM+'party/cards/rd',env=env,capture_output=True)
        for k in c:
            n=k.replace('@','_');a=f'{CM}out/{b}/_full/{n}.png';z=f'{CM}out2/{b}/_full/{n}.png'
            if os.path.exists(z[:-4]+'.svg'): os.remove(z[:-4]+'.svg')
            if not os.path.exists(z): print('NORENDER',b+':'+k,flush=True);continue
            if not os.path.exists(a): print('NEW',b+':'+k,flush=True);continue
            q=lambda f:Image.open(f).convert('L').resize((373,204),Image.BOX)   # a third of the size: the filters shift edges by less than a pixel from run to run
            d=ImageChops.difference(q(a),q(z));t=sum(d.histogram()[20:])
            if t>12: print('DIFF',b+':'+k,t,flush=True)
print('done',flush=True)
