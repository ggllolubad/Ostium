import json, numpy as np, cv2, trace as T
from PIL import Image
# Lych Gate: the two posts (centre lines and edges), the tie beam's under edge, the stone coffin-rest's top (its lit
# top face) and its front face, the posts' feet (the ground line)
id='lych_gate'; im=np.array(Image.open('/home/claude/ostium/build/emblem2/_objcut/'+id+'.png').convert('RGBA')).astype(int)
a=im[...,3]>128; H,W=a.shape; r,g,b=im[...,0],im[...,1],im[...,2]
wood=a&(r>=g)&(g>=b)&~((abs(r-g)<14)&(abs(g-b)<14)&(r>80))
grey=a&(abs(r-g)<16)&(abs(g-b)<16)&(r>85); grey[:600]=False
# posts: in rows 620..1000, the wood runs; left post = runs with x<W/2
posts={'L':[], 'R':[]}
for y in range(560,1060,20):
    xs=np.where(wood[y])[0]
    if len(xs)==0: continue
    runs=np.split(xs,np.where(np.diff(xs)>3)[0]+1)
    for ru in runs:
        if len(ru)<15: continue
        if 330<ru.mean()<780: continue
        k='L' if ru.mean()<W/2 else 'R'; posts[k].append([int(ru.min()),int(ru.max()),y])
# tie beam: the wood band crossing the middle column above the posts' tops, its lower edge
col=wood[:, W//2-150:W//2+150]; rows=np.where(col.sum(axis=1)>200)[0]
beam_bot=int(rows[(rows<600)&(rows>250)].max()); beam_top=int(rows[(rows<600)&(rows>250)].min())
# the coffin-rest: grey region; its top face = the upper grey slab rows
ys,xs=np.where(grey); gy0=int(ys.min()); 
slab=grey.copy(); slab[gy0+90:]=False; sy,sx=np.where(slab)
top=[[int(sx.min()),int(gy0)],[int(sx.max()),int(gy0)]]
slab_bot=int(np.percentile(sy,98)); feet=int(max(p[2] for p in posts['L']))
F={'w':W,'h':H,'bands':[],'regions':{'slab':[[int(sx.min()),gy0],[int(sx.max()),gy0],[int(sx.max()),slab_bot],[int(sx.min()),slab_bot]]},
   'lines':{'postL':[[ (p[0]+p[1])//2,p[2]] for p in posts['L']],'postR':[[ (p[0]+p[1])//2,p[2]] for p in posts['R']],'beamBot':[[W//2-200,beam_bot],[W//2+200,beam_bot]]},
   'points':{'postL_in':[posts['L'][len(posts['L'])//2][1],posts['L'][len(posts['L'])//2][2]],'postL_out':[posts['L'][len(posts['L'])//2][0],posts['L'][len(posts['L'])//2][2]],
             'postR_in':[posts['R'][len(posts['R'])//2][0],posts['R'][len(posts['R'])//2][2]],'slabTL':top[0],'slabTR':top[1],'beamBot':[W//2,beam_bot],'beamTop':[W//2,beam_top],'feetL':[posts['L'][-1][0],feet]}}
print(F['points'], 'slab bottom', slab_bot, 'postL', posts['L'][:2], posts['L'][-1:], 'postR', posts['R'][:1])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
