"""Which bone passes in front of which, counted in pixels, to choose a figure's layer order: python3 order.py <figure>   (needs $OUT/<figure>.pkl)"""
import sys,os,pickle,numpy as np
sys.path.insert(0,os.path.abspath(os.path.dirname(__file__)+'/../../party/solid'))
import rig_out as R,show
w=sys.argv[1];M=pickle.load(open(os.environ['OUT']+'/'+w+'.pkl','rb'));b=R.bone_of(M)[M['obj']];bs=sorted(set(b));px=.6;x0,x1,y0,y1=-300,420,-30,860;P=show.P;V=M['V'];Z={}
def dep(k):
    F=np.ascontiguousarray(M['F'][k]);W=int((x1-x0)*px);H=int((y1-y0)*px);q=R.DIST/(R.DIST-V[:,2]);sx=((V[:,0]*q-x0)*px).astype(np.float32);sy=((y1-(R.HCAM+(V[:,1]-R.HCAM)*q))*px).astype(np.float32);iz=(q/R.DIST).astype(np.float32);t=np.empty((H,W),np.int32);d=np.empty((H,W),np.float32);show.lib.raster(len(F),P(F),P(sx),P(sy),P(iz),W,H,P(t),None,None,P(d),0);return np.where(t>=0,1/np.maximum(d,1e-9),1e6)
for q in bs: Z[q]=dep(b==q)
for i,p in enumerate(bs):
    for q in bs[i+1:]:
        a,c=Z[p],Z[q];u=((a<c-.5)&(c<1e5)).sum();v=((c<a-.5)&(a<1e5)).sum()
        if u+v: print(f'{p:12s} over {q:12s} {u:5d}   under {v:5d}','  <-- both: split one, or look' if min(u,v)>.25*max(u,v) and min(u,v)>40 else '')
