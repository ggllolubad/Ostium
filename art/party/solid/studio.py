"""What every solid figure shares once it is built: openness, a picture of it on grey, and the run from the command line."""
import sys,os,time,pickle,numpy as np
from solid import nrm
def ao(M,n=36,dist=110.):
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    import trimesh
    I=RayMeshIntersector(trimesh.Trimesh(M['V'],M['F'] if M.get('nc') is None else M['F'][~M['nc']],process=False));g=np.random.default_rng(1);Vv=M['V'];N=M['N'];h=np.zeros(len(Vv))
    for _ in range(n): d=nrm(nrm(g.normal(size=(len(Vv),3)))+N).astype(np.float32);h+=I.intersects_any(Vv+N*.8,d)
    a=1-h/n;F=M['F'];e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);d=np.bincount(e[:,0],minlength=len(a))+1
    for _ in range(5): a=(a+np.bincount(e[:,0],a[e[:,1]],len(a)))/d   # few rays: their noise must not read as fur on plate
    M['ao']=a.astype(np.float32)
def middle(im):
    """Cole, 2026-12-30: the heroes a touch down in contrast, the foes a touch up. Blacks lifted, whites held (picture premultiplied, rgb)"""
    a=np.maximum(im[...,3:],1e-4);c=im[...,:3]/a;l=(c@np.array([.30,.55,.15],np.float32))[...,None];y=.040+.925*l;y=np.where(y>.62,.62+(y-.62)*.72,y);return np.dstack([np.clip(np.where(l>.02,c*(y/np.maximum(l,.02)),y),0,1)*a,im[...,3]]).astype(np.float32)
def shoot(M,px=1.4,ss_=2,box=(-235,335,-26,735),**k):
    import show; st=np.ascontiguousarray(M['ST'],np.float32); show.lib.stains(len(st),show.P(st)); k.setdefault('ink',.85);return middle(show.render(M,None,0,px,box,ss=ss_,**k))
def run(make,argv):
    """python3 <hero>.py <figure> [px a unit]: writes $OUT/<figure>.pkl, .png (cut out) and _g.png (on grey). Set OUT in the same command"""
    import cv2; w=argv[1];px=float(argv[2]) if len(argv)>2 else 1.4;M=make(w);t=time.time();ao(M);print('ao',round(time.time()-t,1));O=os.environ.get('OUT','/tmp');pickle.dump(M,open(f'{O}/{w}.pkl','wb'),-1)
    im=shoot(M,px,2,box=M.get('BOX',(-235,335,-26,735)),smn=3000);a=np.maximum(im[...,3:],1e-4);cv2.imwrite(f'{O}/{w}.png',(np.dstack([np.clip(im[...,:3]/a,0,1)[...,::-1],np.clip(im[...,3],0,1)])*255+.5).astype(np.uint8));bg=np.array([128,126,122])/255;cv2.imwrite(f'{O}/{w}_g.png',(np.clip(im[...,:3]+bg*(1-im[...,3:]),0,1)[...,::-1]*255).astype(np.uint8));print('done',im.shape)
