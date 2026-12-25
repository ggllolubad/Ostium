"""fast draft: points on the bodies, z-buffer, plain light. pv.py out.jpg id... : front (63 deg) and three other sides at 40 deg"""
import sys,time; sys.path.insert(0,'/home/claude/ostium/tools/art/items3d')
import numpy as np, kit, rulers
from PIL import Image, ImageDraw
def col(c): return np.array([int(c.lstrip('#')[i:i+2],16) for i in (0,2,4)])/255.
def pts(m,step):
    from rulers_b import skin
    return skin(m,step)
def view(PS,az,el,W=560,H=460,s=None):
    a,e=np.radians(az),np.radians(el); 
    d=np.array([np.sin(a)*np.cos(e),-np.sin(e),np.cos(a)*np.cos(e)]); r=np.array([np.cos(a),0,-np.sin(a)]); u=np.cross(d,r); u=u if u[1]>0 else -u
    im=np.zeros((H,W,3))+.46; zb=np.full((H,W),9.); L=-d*.3+np.array([-.55,.8,-.2]); L/=np.linalg.norm(L)
    P,N,C,E=PS; x=((P@r)*s+W/2).astype(int); y=(H/2-(P@u)*s+ s*.05*np.cos(e)).astype(int); z=P@d; ok=(x>=0)&(x<W-1)&(y>=0)&(y<H-1); x,y,z=x[ok],y[ok],z[ok]; n=N[ok]; n=n*np.where(n@d>0,-1,1)[:,None]
    l=np.clip(n@L,0,1); sh=np.where(l>.62,1.05,np.where(l>.28,.78,.48))[:,None]; c=np.where(E[ok][:,None],C[ok],C[ok]*sh)
    o=np.argsort(-z); 
    im[y[o],x[o]]=c[o]; bg=zb*0; im2=im.copy(); hole=(np.abs(im-.46).sum(2)<1e-9); im[:,1:][hole[:,1:]]=im2[:,:-1][hole[:,1:]]

    return im
out=sys.argv[1]; R=[]
for i in sys.argv[2:]:
    t=time.time(); b=kit.B()
    try: kit.MODELS[i]['f'](b)
    except Exception:
        import traceback; print('FAIL',i,traceback.format_exc()[-500:]); continue
    P,N,C,E=[],[],[],[]
    for m,k,c1,c2,p,kw in b.parts:
        q,n=pts(m,.0015); P.append(q);N.append(n);C.append(np.tile(col(c1),(len(q),1)));E.append(np.full(len(q),k=='emit'))
    P=np.concatenate(P);N,C,E=map(np.concatenate,(N,C,E)); V=np.concatenate([m[0].V for j,m in enumerate(b.parts) if j not in b.nofit]); w=np.ptp(V,axis=0); P-=np.array([(V[:,0].max()+V[:,0].min())/2,0,(V[:,2].max()+V[:,2].min())/2]); s=480/max(w[0],w[2]*1.06)
    print(i,len(b.parts),sum(len(m[0].F) for m in b.parts),w.round(3),round(V[:,1].min(),4),round(time.time()-t,1),flush=True)
    im=np.concatenate([view((P,N,C,E),*v,s=s) for v in ((0,63),(0,36),(120,40),(240,40))],1); R.append(im); Image.fromarray((np.clip(np.concatenate(R),0,1)*255).astype(np.uint8)).save(out,quality=88)

