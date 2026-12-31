"""Straps that end in plain sight. OUT=<dir of the pkl> python3 ends.py <figure> ...    writes OUT/ends_<figure>.png and prints each one.
A strap, loop or cord goes round something, and that thing hides its far end (Cole found a case hooked on nothing after three grades, 2026-12-30; the reviewer then found three more).
A visible end is a question, not a verdict: the tongue of a belt and the tail of a bandage hang free by right. Say of each what it is."""
import sys,os,pickle,cv2,numpy as np,trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
O=os.environ.get('OUT','/tmp')+'/';WHAT=('strap','loop','cord','hanger','lace','thong','rope','sling','hook','chain','band','belt','string','tie');FREE=('tail','tongue','loose end','fringe','sash')
def ends(M):
    V,F,ob=M['V'],M['F'],M['obj'];pc=lambda i:V[F[ob==i].ravel()].mean(0);RV=np.array([pc(i) for i,n in enumerate(M['name']) if str(n) in ('rivet','stud','mount','knot','button')]+[[1e6]*3]);I=RayMeshIntersector(trimesh.Trimesh(V,F,process=False));out=[]
    for i,nm in enumerate(M['name']):
        if not any(w in str(nm) for w in WHAT+FREE): continue
        f=F[ob==i];last=f.max();c=np.bincount((f-f.min()).ravel())
        for q in (last-1,last): # the middles of a tube's two caps are its last two points
            nb=np.unique(f[(f==q).any(1)]);nb=nb[nb!=q]
            if len(nb)<5 or c[q-f.min()]!=len(nb): continue
            r=np.linalg.norm(V[nb]-V[q],axis=1)
            if r.max()<1.7: continue   # laces and stitches are too fine to tell
            P=np.vstack([V[q][None],V[q]+(V[nb]-V[q])*.7]);o=P+np.array([0,0,500.]);loc,ray,_=I.intersects_location(o,np.broadcast_to([0,0,-1.],o.shape),multiple_hits=False);z=np.full(len(P),-1e9);z[ray]=loc[:,2]
            if np.linalg.norm(RV-V[q],axis=1).min()<9.: continue   # riveted, sewn or knotted there
            seen=(z<P[:,2]+r.max()*1.05+.4).mean()
            if seen>.5: out.append((str(nm),V[q],float(r.max()),any(w in str(nm) for w in FREE)))
    return out
if __name__=='__main__':
    from studio import shoot
    for w in sys.argv[1:]:
        M=pickle.load(open(O+w+'.pkl','rb'));E=ends(M);bx=M['BOX'];px=2.;im=shoot(M,px,2,bx,smn=2500);bg=np.array([128,126,122])/255;im=(np.clip(im[...,:3]+bg*(1-im[...,3:]),0,1)[...,::-1]*255).astype(np.uint8).copy()
        for k,(n,p,r,fr) in enumerate(E):
            c=(int((p[0]-bx[0])*px),int((bx[3]-p[1])*px));cv2.circle(im,c,int(r*px)+7,(60,200,60) if fr else (40,40,255),2);cv2.putText(im,str(k+1),(c[0]+int(r*px)+8,c[1]-4),0,.55,(255,255,255),2);print(w,k+1,n,'free by right?' if fr else 'ENDS IN SIGHT',np.round(p,0))
        cv2.imwrite(O+'ends_'+w+'.png',im)
