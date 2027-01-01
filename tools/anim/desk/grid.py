"""grid.py foe foe ... : each as it is drawn with its own coordinates, side by side -> $DESK/p/g.png. Read places for keys and cues off it."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); DESK = os.environ.get("DESK", "/tmp/ostium_desk"); os.makedirs(DESK + "/p", exist_ok=True); os.chdir(ROOT)
import sys,json
sys.path.insert(0,'tools/anim'); import pose,cv2,numpy as np
from PIL import Image
S=DESK+'/p/'; out=[]
for k in sys.argv[1:]:
    j=json.load(open(f'data/rigs_li/{k}.json')); W,H=j['canvas']; sc=430/H
    f=pose.Fig(k,sc); st=pose.load_set('foe_'+k if __import__('os').path.exists('data/motions/foe_'+k+'.json') else 'foe_courier'); im=f.draw(f.pose(st,[],pose.faces(k)),(-80,-60,W*1.0,H*1.0),{}).copy()
    for v in range(0,int(max(W,H)),50):
        c=(255,255,0) if v%100==0 else (150,150,150)
        x=int((v+80)*sc); y=int((v+60)*sc)
        cv2.line(im,(x,0),(x,im.shape[0]),c,1); cv2.line(im,(0,y),(im.shape[1],y),c,1)
        if v%100==0: cv2.putText(im,str(v),(x+1,9),0,.3,(255,255,0),1); cv2.putText(im,str(v),(1,y-1),0,.3,(255,255,0),1)
    cv2.putText(im,k,(30,22),0,.42,(0,255,255),1); out.append(im)
h=max(o.shape[0] for o in out); out=[np.pad(o,((0,h-o.shape[0]),(0,6),(0,0))) for o in out]
n=6; rows=[np.hstack(out[i:i+n]) for i in range(0,len(out),n)]; w=max(r.shape[1] for r in rows)
Image.fromarray(np.vstack([np.pad(r,((0,4),(0,w-r.shape[1]),(0,0))) for r in rows])).save(S+'g.png')
