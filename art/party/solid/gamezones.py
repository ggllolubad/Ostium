"""Every joint of a figure, LARGE, in every motion, put together from the pictures the GAME draws (its layers, their maps, its shader's light), not from the solid.
zones.py draws each bone's solid with a line all round it: at a joint it shows lines, tones and holes that the export mends or fades away, and it cannot show what the export itself does wrong. Judge a joint HERE; use zones.py to find
out why (2026-12-31: one of five points on a list was only in zones.py).
OUT=<dir with ang_<key>.json> python3 gamezones.py <figure> [zone ...]      writes OUT/game_<figure>/<zone>.jpg
ROOT=<dir>   read the layers there (<ROOT>/assets/art/rigs_li, <ROOT>/data/rigs_li), not in the repository
FINE=<px>    first bakes the figure's pkl (in OUT) at this many pixels a unit into OUT/fine/ and reads that: sharp cells, and the game's files are not touched. 2.4 takes about as long as an export. The export itself is .9, soft at this size"""
import sys,os,json,pickle,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from zones import ZONES
from room_sim import ss
H=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/'
KD=np.array([[.50,.50,.53],[.84,.83,.80],[.92,.92,.92],[.40,.39,.39],[.74,.74,.73]],np.float32);LUM=np.array([.30,.55,.15],np.float32)   # the shader's plain day
LAD=np.array([[.31,.315,.345],[.50,.50,.525],[.73,.73,.75],[1,1,1],[1.25,1.245,1.23]],np.float32);TH=[.17,.38,.62,.86]
def fine(fig,px,D):
    """the figure's export at another size, beside OUT"""
    import rig_out
    R=D+'fine/';k=rig_out.RIGS[fig]['key'];os.makedirs(R+f'assets/art/rigs_li/{k}',exist_ok=True);os.makedirs(R+'data/rigs_li',exist_ok=True);rig_out.write(pickle.load(open(D+fig+'.pkl','rb')),fig,px,ss=1 if px>=1.8 else 2,root=R);return R
def light(c):
    """c: H W 12, premultiplied over the figure: rgb a | n (already turned onto the screen) bias hatch | right left above open"""
    a=np.maximum(c[...,3:4],1e-4);q=c/a;nx,ny,bias,hat=[q[...,i] for i in (4,5,6,7)];v=q[...,8:12];z2=np.clip(1-nx**2-ny**2,0,1);sh=lambda x:ss(.18,.82,x);vr,vl,vu,o=sh(v[...,0]),sh(v[...,1]),sh(v[...,2]),v[...,3]
    L=np.where((nx>0)[...,None],KD[0]*vr[...,None],KD[1]*vl[...,None])*(nx**2)[...,None]+np.where((ny<0)[...,None],KD[2]*vu[...,None],KD[3]*o[...,None])*(ny**2)[...,None]+KD[4]*(z2*o*(.35+.65*(.25+.75*np.maximum(np.maximum(vr,vl),vu))))[...,None]
    f=KD.mean(0);L=L+f*.10*o[...,None];E=max(float(f@LUM),.05);l=L@LUM;t=.60*l/E**.62+bias;k=np.ones(t.shape+(3,),np.float32)*LAD[0]
    for i in range(4): w=ss(TH[i]-.03,TH[i]+.03,t)[...,None];k=k*(1-w)+LAD[i+1]*w
    m=hat>.5;hh=np.where(m,(hat-.53)/.47,hat/.47);ink=(ss(hh-.16,hh+.10,ss(.44,.14,t))*(hh<.97)*np.where(m,.30,.72-.36*ss(.42,.74,q[...,:3]@LUM)))[...,None];r=np.clip(q[...,:3],0,1)*k*(L/np.maximum(l,1e-3)[...,None])*1.18;r=r*(1-ink)+np.array([.075,.062,.06])*ink;return np.clip(r,0,1)*c[...,3:4]
def load(root,key):
    J=json.load(open(root+f'data/rigs_li/{key}.json'));o=[];four=lambda i:i if i.shape[2]==4 else np.dstack([i,np.full(i.shape[:2],255,i.dtype)]);rd=lambda n:four(cv2.imread(root+f'assets/art/rigs_li/{key}/{n}.webp',cv2.IMREAD_UNCHANGED)).astype(np.float32)/255   # a picture that is opaque all over is stored without alpha
    
    for l in sorted(J['layers'],key=lambda l:l['z']):
        c,n,v=rd(l['name']),rd(l['name']+'_n'),rd(l['name']+'_v');h,w=c.shape[:2];n,v=n[...,[2,1,0,3]],v[...,[2,1,0,3]];v=v if v.shape[0]==h else cv2.resize(v,(w*(2 if 'shade' in l else 1),h));v=[v[:,:w],v[:,w:2*w] if v.shape[1]>=2*w else v[:,:w]];o.append((l,c[...,[2,1,0,3]],n,v))
    return J,o
def draw(Ls,T,a,V,w,h=None):
    """the layers under the bones' places T (and angles a), seen through V: canvas -> picture, w wide: twelve channels, premultiplied"""
    h=h or w;p=np.zeros((h,w,12),np.float32)
    for l,col,n,v in Ls:
        h_,w_=col.shape[:2];M=V@T[l['bone']]@np.array([[l['size'][0]/w_,0,l['pos'][0]],[0,l['size'][1]/h_,l['pos'][1]],[0,0,1.]]);q=(M@np.array([[0,w_,0,w_],[0,0,h_,h_],[1,1,1,1]]))[:2]
        if q[0].max()<0 or q[1].max()<0 or q[0].min()>w or q[1].min()>h: continue
        far=max([abs(float(a.get(b,0.))) for b in l.get('shade',())]+[0.]);k=1-float(ss(5.,38.,far));vv=(v[0]*k+v[1]*(1-k)) if 'shade' in l else v[0];nn=n[...,:2]*2-1;R=T[l['bone']][:2,:2];R=R/np.sqrt(abs(np.linalg.det(R)));nn=nn@R.T.astype(np.float32)
        f=np.dstack([col[...,:3],np.ones((h_,w_),np.float32),nn,(n[...,2]-.5)*2,n[...,3],vv])*col[...,3:4];z=np.sqrt(abs(np.linalg.det(M[:2,:2])))
        if z<.7: f=np.dstack([cv2.GaussianBlur(f[...,j:j+4],(0,0),.35/z) for j in (0,4,8)])
        e=np.dstack([cv2.warpAffine(f[...,j:j+4],M[:2].astype(np.float32),(w,h),flags=cv2.INTER_LINEAR if z<1.2 else cv2.INTER_CUBIC) for j in (0,4,8)]);al=np.clip(e[...,3:4],0,1);p=e+p*(1-al)
    return p
PRE=dict(hang=(1.,175.),plumb=(1.,180.),upright=(1.,180.),panel=(1.,175.),cape=(.55,30.),cloth=(.5,32.),sleeve=(1.,60.),hair=(.6,30.),skirt=(.25,12.),strap=(.35,10.))   # motion_player.gd DYN_PRESETS: g, max
def add(T,J,a,turn=None):
    """bones the pose file does not know (loose pieces put in since): turned by turn[bone] degrees, or, without that, hanging where gravity leaves them at rest in that pose"""
    for b,v in J['bones'].items():
        if b in T: continue
        P=T[v['parent']];d=v.get('dyn',{});g,m=PRE.get(d,(.5,32.)) if isinstance(d,str) else (float(d.get('g',0.)),float(d.get('max',32.)));t=(turn or {}).get(b,0.) if turn is not None else float(np.clip(-g*np.degrees(np.arctan2(P[1,0],P[0,0])),-m,m))
        q=np.radians(t);p=np.array(v['pivot'],float);R=np.array([[np.cos(q),-np.sin(q)],[np.sin(q),np.cos(q)]]);T[b]=P@np.vstack([np.c_[R,p-R@p],[0,0,1]]);a['angles'].setdefault(b,t)
def main(fig,want):
    import rig_out
    D=os.environ.get('OUT','/tmp')+'/';key=rig_out.RIGS[fig]['key'];root=os.environ.get('ROOT',H).rstrip('/')+'/'
    if os.environ.get('FINE'): root=fine(fig,float(os.environ['FINE']),D)
    A=json.load(open(D+f'ang_{key}.json'));J,Ls=load(root,key);sc=float(J['scale']);px=float(os.environ.get('S','2.4'));o=D+f'game_{fig}/';os.makedirs(o,exist_ok=True);cell=int(os.environ.get('CELL','360'))
    for name,(bones,wide) in ZONES.items():
        bones=[b for b in bones if b in J['bones']]
        if want and name not in want or not bones: continue
        w=int(wide*px);tiles=[]
        for i,a in enumerate(A):
            T={b:np.array([[t[0],t[2],t[4]],[t[1],t[3],t[5]],[0,0,1]]) for b,t in a['x'].items()};add(T,J,a);c=np.mean([(T[b]@np.array([*J['bones'][b]['pivot'],1.]))[:2] for b in bones],0);s=px/sc;V=np.array([[s,0,w/2-c[0]*s],[0,s,w/2-c[1]*s],[0,0,1]])
            p=draw(Ls,T,a['angles'],V,w)
            p=light(p)+np.array([.50,.494,.478],np.float32)*(1-np.clip(p[...,3:4],0,1));p=(np.clip(cv2.resize(p[...,::-1],(cell,cell),interpolation=cv2.INTER_AREA),0,1)*255).astype(np.uint8);cv2.putText(p,f'{i+1} {a["name"]}',(8,22),0,.55,(255,255,255),3);cv2.putText(p,f'{i+1} {a["name"]}',(8,22),0,.55,(30,30,160),1);p[:,-2:]=40;p[-2:]=40;tiles.append(p)
        while len(tiles)%4: tiles.append(tiles[0]*0+60)
        cv2.imwrite(o+name+'.jpg',np.vstack([np.hstack(tiles[i:i+4]) for i in range(0,len(tiles),4)]),[cv2.IMWRITE_JPEG_QUALITY,88])
    print(fig,len(A),'motions in',o)
if __name__=='__main__': main(sys.argv[1],set(sys.argv[2:]))
