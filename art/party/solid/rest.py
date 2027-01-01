"""The whole figure at rest, large, put together from the pictures the GAME draws, not from the solid (the large still of studio.py draws a line round every piece, also where the export lets two pieces run into one another: judge a loose piece at rest HERE).
OUT=<dir> python3 rest.py <figure>[=<root>] ...     writes OUT/rest_<figure>.png (cut out) and OUT/rest.png, all of them side by side on one floor. root: a FINE bake of gamezones.py (OUT/fine) for sharp pictures; without it the game's own files. S= pixels a unit (2)"""
import sys,os,json,numpy as np,cv2
from gamezones import load,draw,light,H
def rest(fig,root,px):
    import rig_out
    J,Ls=load(root.rstrip('/')+'/',rig_out.RIGS[fig]['key']);sc=float(J['scale']);s=px/sc;X=[min(l['pos'][0] for l,*_ in Ls)-4,min(l['pos'][1] for l,*_ in Ls)-4,max(l['pos'][0]+l['size'][0] for l,*_ in Ls)+4,max(l['pos'][1]+l['size'][1] for l,*_ in Ls)+4]
    V=np.array([[s,0,-X[0]*s],[0,s,-X[1]*s],[0,0,1.]]);p=draw(Ls,{b:np.eye(3) for b in J['bones']},{},V,int((X[2]-X[0])*s),int((X[3]-X[1])*s));return light(p),np.clip(p[...,3:4],0,1),(float(J['ground'])-X[1])*s
if __name__=='__main__':
    D=os.environ.get('OUT','/tmp')+'/';px=float(os.environ.get('S','2'));I=[]
    for w in sys.argv[1:]:
        f,_,r=w.partition('=');c,a,g=rest(f,r or H,px);I.append((c,a,g));cv2.imwrite(D+f'rest_{f}.png',(np.dstack([np.clip(c/np.maximum(a,1e-4),0,1)[...,::-1],a])*255+.5).astype(np.uint8))
    up=max(g for *_,g in I);dn=max(c.shape[0]-g for c,a,g in I);o=np.full((int(up+dn)+80,sum(c.shape[1]+70 for c,*_ in I)+70,3),(.50,.494,.478),np.float32);x=70
    for c,a,g in I: y=int(40+up-g);h,w=c.shape[:2];o[y:y+h,x:x+w]=c+o[y:y+h,x:x+w]*(1-a);x+=w+70
    cv2.imwrite(D+'rest.png',(np.clip(o[...,::-1],0,1)*255).astype(np.uint8));print(D+'rest.png',o.shape)
