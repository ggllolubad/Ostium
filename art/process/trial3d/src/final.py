"""The four deliverables. final.py full|room|turn|frames <a> <b> <out dir>   (python3 thane.py first)"""
import sys
from room import *
from anim import *
O=sys.argv[-1];os.makedirs(O,exist_ok=True)
SX,SY,OX,OY=2.0859,2.0425,-583.6,-48.   # the hall's painting -> the 1920 screen, as the game lays it
PXU,FX,FY=.7607,1243.8,814.             # the thane there: pixels a unit, where he stands
CX,CY=544,44
def floor_shadow(V_,F,key,px,box,ss=1,soft=(2.2,9.),far=1.):
    """the true shadow: every point of him thrown along the light on to the floor, seen by the same eye"""
    x0,x1,y0,y1=box;W=int(round((x1-x0)*px*ss));H=int(round((y1-y0)*px*ss));k=nz(key);out=np.zeros((H,W),np.float32)
    for lim,sf,g in ((90,soft[0],.55),(1e9,soft[1],.6)):
        y=np.maximum(V_[:,1],0);P_=V_-np.outer(y/k[1]*far,k);q=DIST/(DIST-P_[:,2]);sx=((P_[:,0]*q-x0)*px*ss).astype(np.float32);sy=((y1-(HCAM-HCAM*q))*px*ss).astype(np.float32);iz=np.ones(len(V_),np.float32);tri=np.empty((H,W),np.int32);d=np.empty((H,W),np.float32)
        f=F[V_[F].max(1)[:,1]<lim] if lim<1e8 else F;f=np.ascontiguousarray(f);lib.raster(len(f),P(f),P(sx),P(sy),P(iz),W,H,P(tri),None,None,P(d),0);m=cv2.GaussianBlur((tri>=0).astype(np.float32),(0,0),sf*px*ss);out=1-(1-out)*(1-g*m)
    return out
def ground(im,V_,F,key,px,box,k=.8): # him and his shadow on clear ground
    s=floor_shadow(V_,F,key,px,box)[...,None][:im.shape[0],:im.shape[1]]*k;a=im[...,3:];return np.dstack([im[...,:3]+np.array([.05,.05,.055])*s*(1-a),a+s*(1-a)]).astype(np.float32)
def png(p,im): a=np.maximum(im[...,3:],1e-4);cv2.imwrite(p,(np.dstack([np.clip(im[...,:3]/a,0,1)[...,::-1],np.clip(im[...,3],0,1)])*255+.5).astype(np.uint8))
def hall_plate():
    R='/home/claude/ostium/assets/art/rooms/barrow_hall_';rd=lambda n:cv2.imread(R+n+'.webp',-1);s0=3.5;fit=lambda a:cv2.resize(a,(int(a.shape[1]*SX/s0),int(a.shape[0]*SY/s0)),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    f,m,l,fo,lf=[fit(rd(n)) for n in ('far','mid','low','fore','lowfore')];W=f.shape[1];cv=np.zeros((1400,W,3),np.float32);fr=np.zeros((1400,W,4),np.float32);b=f*(1-m[...,3:])+m[...,:3]*m[...,3:];cv[:b.shape[0]]=b;y=int(468*SY);cv[y:y+l.shape[0]]=l;fr[:fo.shape[0]]=fo;fr[y:y+lf.shape[0]]=lf
    c=lambda a:a[CY-int(OY):CY-int(OY)+800,CX-int(OX):CX-int(OX)+1280];return c(cv)[...,::-1],np.dstack([c(fr)[...,2::-1],c(fr)[...,3:]])
def finish(im,K,px,gy):
    """shaders/stage_light.gdshaderinc stage_finish in short: the room's black, its strength of colour, the light from behind round the edge"""
    a=im[...,3];c=im[...,:3]/np.maximum(a[...,None],1e-4);l=(c*[.3,.55,.15]).sum(-1,keepdims=True);c=l+(c-l)*.86;ink=np.array([.0286,.0345,.0315]);c=ink+c*(1-ink)
    H=a.shape[0];h=(gy-np.arange(H))[:,None,None];c*=.6+.4*np.clip((h+1)/21,0,1)
    b=cv2.blur(a,(9,9));op=1-b;gx=cv2.Sobel(b,cv2.CV_32F,1,0);gy_=cv2.Sobel(b,cv2.CV_32F,0,1);n=np.sqrt(gx*gx+gy_*gy_)+1e-4;t=np.clip(.36+.75*np.maximum((-gx*.55-gy_*-.0+gy_*.75)/n,0),0,1.2);e=np.clip((op-.05)/.5,0,1)*t*np.clip(h[...,0]/7,0,1);r=np.array(K[5])/max(K[5])*1.05;e=e[...,None]*.8;c=c*(1-e)+np.maximum(r*(.6+.6*c),c)*e
    return np.dstack([np.clip(c,0,1)*a[...,None],a]).astype(np.float32)
def frame(M,T,bgd,K,L):
    bg,fr=bgd;px=PXU;box=((CX-FX)/px,(CX+1280-FX)/px,(FY-CY-800)/px,(FY-CY)/px);im,inf=render(M,T,0,px,box,light=L,ss=3,raw=True,smn=1400);im=finish(im[:800,:1280],K,px,FY-CY);s=floor_shadow(inf['V'],M['F'],L['key'],px,box)[:800,:1280,None]
    b=bg*(1-s*np.array([.62,.60,.58]));y=int(FY-CY);n=800-y;rf=im[y-n:y][::-1];rf=cv2.GaussianBlur(rf,(0,0),1.4);w=.30*np.exp(-np.arange(n)/22.)[:,None,None];b[y:]=b[y:]*(1-w*rf[...,3:])+rf[...,:3]*w*.9
    o=im[...,:3]+b*(1-im[...,3:]);return np.clip((o*(1-fr[...,3:])+fr[...,:3]*fr[...,3:])*255+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    M=pickle.load(open(D+'/../out/thane.pkl','rb'));m=Man(M)
    for i in range(45): T0=m.step(m.body({n:0. for n in KEYS},0,0.),1/30)
    w=sys.argv[1]
    if w=='full':
        b=(-370,235,-28,820);px=1400/848;im,f=render(M,T0,0,px,b,ss=3,raw=True,smn=3000);png(O+'/trial3d_full.png',ground(im,f['V'],M['F'],(-.35,1,.12),px,b))
    if w=='room': bake(M,O+'/thane_room.png',T0,px=2.)
    if w=='turn':
        from PIL import Image,ImageDraw,ImageFont
        import glob
        b=(-400,360,-40,825);px=1.25;V_=[]
        for y,n in ((-46,'side'),(0,'three quarter front (as he stands in the fight)'),(46,'front'),(135,'three quarter back'),(226,'back')):
            m=Man(M)
            for i in range(45): T=m.step(m.body({n_:0. for n_ in KEYS},y,0.),1/30)
            im,f=render(M,T,0,px,b,ss=3,raw=True,smn=2600);a=over(ground(im,f['V'],M['F'],(-.35,1,.12),px,b),(120,112,104));a=np.vstack([a,np.full((56,a.shape[1],3),(120,112,104),np.uint8)]);q=Image.fromarray(a);d=ImageDraw.Draw(q);F_=[g for g in glob.glob('/home/claude/ostium/assets/fonts/*') if g.lower().endswith(('.ttf','.otf'))];F_=[g for g in F_ if 'fell' in g.lower()] or F_;t=ImageFont.truetype(sorted(F_)[0],30);d.text((a.shape[1]/2,a.shape[0]-34),n,(28,24,22),font=t,anchor='mm');V_.append(np.array(q))
        Image.fromarray(np.hstack(V_)).save(O+'/trial3d_full_turn.jpg',quality=92)
    if w=='frames':
        from film import frames
        a,e=int(sys.argv[2]),int(sys.argv[3]);P_=frames(M,0,7.2);bg=hall_plate();K=hall();L=light()
        for i in range(a,min(e,len(P_)),int(os.environ.get('STEP','1'))): cv2.imwrite(f'{O}/f{i:04d}.png',frame(M,P_[i][1],bg,K,L)[...,::-1])
