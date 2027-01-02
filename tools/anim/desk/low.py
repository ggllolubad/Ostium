"""low.py <foe> <clip> <moments> <bone,bone> : how far the lowest painted point of these bones is over (-) or under (+) the floor line, in rig px. pose.py's view: no floor guard, no run."""
import os, sys; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); sys.path.insert(0, "tools/anim"); import pose, numpy as np
k,c,n,bs=sys.argv[1:5]; f=pose.Fig(k,.5); st=pose.load_set('foe_'+k); W,H=f.j['canvas']; fc=pose.faces(k); cl=st[c]
hide=[l['name'] for l in f.j['layers'] if l['bone'] not in bs.split(',')]
n=int(n)
for i in range(n):
    u=(i+.5)/n; P=f.pose(st,[(cl,u,1.0)],fc); bx=(-400,-200,W+200,H+200); im=f.draw(P,bx,{},hide,bg=(0,0,0)); r=np.where(im.max(axis=2).max(axis=1)>20)[0]
    print(round(u,2), round(r.max()/.5-200-f.j['ground']) if len(r) else None, end=' | ')
print()
