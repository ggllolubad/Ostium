"""Draws the solid figure in the game's pen. render(M, pose, cam, light, h) -> RGBA float 0..1"""
import numpy as np, ctypes, pickle, cv2, os, sys, time
D=os.path.dirname(os.path.abspath(__file__));lib=ctypes.CDLL(D+'/pen.so');P=lambda a:a.ctypes.data_as(ctypes.c_void_p)
hx=lambda s:[int(s[i:i+2],16)/255 for i in (1,3,5)]
PAL={0:['#dbe1d2','#abb4a6','#7c877e','#4c5856','#272f32'],1:['#c9ad96','#8d7060','#5c4840','#382d2b','#1b1818'],2:['#bdb8ae','#87837d','#5a5756','#373538','#1b1a1e'],3:['#d8d6cb','#93908a','#62605f','#3a393b','#19191c'],4:['#e2e2d4','#aaa89a','#74736a','#444541','#232526'],5:['#8f9a8c','#626d62','#424b45','#282f2d','#151a1a'],6:['#a9a28e','#777162','#504d45','#302f2c','#191a1a'],7:['#b59a7a','#7e664f','#544436','#332a24','#1a1614'],8:['#b8b6ac','#7c7b78','#4e4e4f','#2c2d30','#141518'],9:['#f4fafb','#cfe0ea','#9bb6ca','#5f7f9b','#2e465f'],10:['#d3bb98','#9a8062','#6b5641','#40322a','#1f1713'],11:['#f2f4ea','#c3c8bd','#8b908a','#4b5152','#22262a'],12:['#ffffff','#eaf3f5','#c3d6de','#8faab8','#56707f'],13:['#dfe3c8','#b3bd9c','#7f8c6e','#4c5a45','#263026'],14:['#d9cda8','#a99a76','#77694d','#463c2c','#221c16'],15:['#4a4448','#2a2628','#171416','#0e0c0e','#080708'],16:['#c3cba8','#8f9b7a','#626e57','#3b463c','#1d2524'],
 17:['#d0d4d6','#9da2a8','#70757d','#484b53','#22242a'],18:['#a6a9ad','#70737a','#50525a','#35363d','#1a1a1f'],19:['#c2a983','#937a57','#69553b','#443628','#1f1813'],20:['#e6dcc4','#bfb296','#8d816b','#5a5146','#2b2624'],
 21:['#c4483a','#96271f','#6b1a17','#431213','#1e0a0c'],22:['#b8916a','#8a6442','#64452d','#3f2a1d','#1c120d'],23:['#ecd79a','#b8985a','#836638','#4f3b23','#211810'],24:['#ffe9a8','#ffd277','#f2b45a','#c0772f','#6a3a18'],25:['#a9a493','#7f7862','#5b5443','#3a342b','#1a1714'],
 # people: living skin tan, fair, brown; black leather, black wool; hair black, brown, grey; the white of an eye; grey-green wool; velvet; white linen and feather; lips; brown boot leather; raw linen
 26:['#e6bd97','#c89570','#9a6a50','#643f35','#30201f'],27:['#efd3bd','#d5ab93','#a97b69','#6f4a43','#372427'],28:['#b88a66','#8c6147','#654334','#422b26','#201619'],29:['#8c7c6e','#5b4f48','#3f3633','#292323','#151214'],30:['#5f5b66','#3a3741','#28262f','#1b1a21','#0f0e13'],
 31:['#6f6866','#3f3a3b','#282425','#1a1719','#0e0c0e'],32:['#a58366','#6e4f3a','#4a3528','#30231d','#191314'],33:['#dcd8cf','#aba69c','#7b7670','#4d4a4a','#262527'],34:['#f4eee0','#dcd4c4','#a89f94','#6e6663','#3a3335'],35:['#a39c86','#787261','#575247','#393632','#1d1b1c'],
 36:['#6f6884','#423c56','#2d293d','#1e1b2a','#110f18'],37:['#f0eadb','#cfc7b6','#9d968a','#66615d','#343134'],38:['#c98f78','#a4654f','#7a4438','#4f2b29','#27181a'],39:['#a98764','#785a42','#54402f','#362922','#1b1513'],40:['#e4dac2','#beb196','#8e836d','#5b5247','#2b2623'],
 # the Elementalists: travelling wool, midnight wool, pale thread, felt, copper, brass gone green, fleece, faded violet; then skin with old ink in it: fire, frost, lightning (blue-violet, Cole 2026-12-31: never yellow), water, toxin, void
 41:['#b3a68f','#857866','#5d5248','#3c3431','#1d191a'],42:['#6a7390','#3f4763','#2a304a','#1b1f32','#0f111c'],43:['#efe6c6','#d2c69c','#a3966f','#6b6149','#363026'],44:['#6d6872','#474250','#312d3a','#211e28','#121017'],
 45:['#e8b48c','#b87550','#844b34','#512d23','#22140f'],46:['#b9c6a4','#84957a','#5d6c5b','#3b4640','#1c2220'],47:['#e6dcc6','#c3b69c','#938671','#5e5449','#2d2725'],48:['#8a7899','#5f4e70','#443752','#2d2538','#17131e'],
 49:['#c9785a','#a14f3a','#75352b','#4a2422','#241416'],50:['#a9b9bd','#7d949e','#566d79','#384952','#1d262d'],51:['#c9c4ff','#8f86e6','#5546c0','#38307c','#1a1738'],52:['#7f97b4','#4f6d94','#37506f','#25374c','#141d29'],53:['#97a56c','#6b7d47','#4c5a35','#323c27','#191f16'],54:['#a386a6','#775a80','#553f5e','#382b40','#1c1722'],
 # wools dark in themselves (a tone pushed down draws the pen's hatching all over): soot-brown, black-blue, black-brown, dark red lining
 55:['#806d58','#56473b','#3d322b','#282120','#151213'],56:['#3a405a','#21263a','#161a29','#0f111b','#090a10'],57:['#625b4f','#3f3a33','#2c2925','#1e1c1a','#121111'],58:['#8e4b3d','#612f27','#45211d','#2b1715','#180e0e'],
 # violet cloth washed out by sun and sweat (the Catalyst's sash)
 59:['#9d93a0','#766b7a','#574e5c','#3a343f','#1f1b23'],
 # old ink dark in itself (a tone pushed down left a pale halo round every line, and paled with the skin in a bright room): fire, frost, lightning, water, toxin, void; then weathered tan skin, half a step under 26; linen gone grey with wear
 60:['#96503c','#7a3a2a','#5a2c22','#3b211d','#201413'],61:['#64808c','#48616e','#34495a','#26343f','#161d24'],62:['#6c60cc','#5043b4','#3b3288','#29235a','#15132e'],63:['#47668e','#30507a','#25405f','#1b2e46','#111822'],64:['#62743f','#4a5b2f','#374524','#272f1c','#161a12'],65:['#614b69','#48344f','#36283d','#261d2c','#151118'],
 66:['#d3a780','#b28160','#875745','#57382e','#2a1c19'],67:['#cabfa6','#a3977f','#776d5c','#4c4439','#262220'],68:['#8278d4','#6c61c6','#4c429c','#322b6a','#1a1738'],
 # the near white heart of lightning (Cole, 2026-12-31: blue-violet with a heart near white), always with 51 or 62 left standing on both sides of it: on skin, cloth and glass alike
 69:['#f8f6ff','#e6e1fc','#c2bbe8','#8d85bd','#4a4372']}
NM=max(PAL)+1
RAMP=np.array([[c for h in reversed(PAL[m]) for c in hx(h)] for m in range(NM)],np.float32)
class Lt(ctypes.Structure): _fields_=[('K',ctypes.c_float*18),('key',ctypes.c_float*3),('kcol',ctypes.c_float*3),('kk',ctypes.c_float),('amb',ctypes.c_float),('gain',ctypes.c_float),('sm_o',ctypes.c_float*3),('sm_u',ctypes.c_float*3),('sm_v',ctypes.c_float*3),('sm_w',ctypes.c_float*3),('sm_s',ctypes.c_float),('sm_n',ctypes.c_int),('sm_bias',ctypes.c_float),('px',ctypes.c_float),('hatch',ctypes.c_float),('grade',ctypes.c_float),('time',ctypes.c_float)]
# right left above below front behind
NEUTRAL=dict(K=[[.56]*3,[.98]*3,[1.15]*3,[.44]*3,[.86]*3,[.5]*3],key=(-.55,.66,.55),kcol=(1,1,1),kk=.62,amb=.62,gain=.80,grade=0.)
def nz(a): a=np.asarray(a,float);return a/np.linalg.norm(a)
def skin(M,T):
    if T is None: return M['V'].astype(np.float32),M['N'].astype(np.float32)
    A=np.stack([T.get(b,np.eye(4)) for b in M['bones']]).astype(np.float32)
    if 'W4' not in M: i=np.argsort(-M['W'],1)[:,:4];w=np.take_along_axis(M['W'],i,1);M['I4']=i;M['W4']=(w/w.sum(1,keepdims=True)).astype(np.float32)
    m=(A[M['I4']]*M['W4'][...,None,None]).sum(1);return (np.einsum('nij,nj->ni',m[:,:3,:3],M['V'])+m[:,:3,3]).astype(np.float32),np.einsum('nij,nj->ni',m[:,:3,:3],M['N']).astype(np.float32)
def turn(a,c=(0,0,0)): a=np.radians(a);R=np.eye(4);R[:3,:3]=[[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]];c=np.asarray(c,float);R[:3,3]=c-R[:3,:3]@c;return R
def noise2(W,H,s,seed): r=np.random.default_rng(seed).random((int(H/s)+3,int(W/s)+3)).astype(np.float32);return cv2.resize(r,(W,H),interpolation=cv2.INTER_CUBIC)-.5
_n={}
def nz2(W,H,s,seed):
    k=(W,H,round(s,2),seed)
    if k not in _n: _n[k]=noise2(W,H,s,seed)
    return _n[k]
SEAM=.38   # weight of the hair line where a sleeve or a bare arm is parted between two layers (a figure's RIGS may set its own: 'hair')
DRAPED={'mantle','hood','cape','shirt'}   # on wide hanging cloth a short stroke belongs to no fold
SOFT={'shirt','smock','hood','cape','mantle','skirt','breeches','seat','apron','bib','sleeve','boot','tail','jerkin','sash','shoe','boot top','cap','cuff'}
def pen_line(tri,dep,obj,M,nr,tn,S,ink=1.,sil_k=1.5,seam=None,info=None):
    """how strongly the ink line covers each pixel: by the gap in depth, at the outline and at creases. seam: for a cut-out layer, the group
    whose cloth or skin goes on past its edge in another layer (0 none): a cut there is a hair line, no outline (a sleeve parted at the elbow). info: a dict that gets 'fold', where the line is a crease within one piece"""
    H,W=tri.shape
    # ---- the line
    cov=tri>=0;ob=np.where(cov,obj[tri],-1);z=np.where(cov,1/np.maximum(dep,1e-9),1e6).astype(np.float32);lw=np.where(cov,M['LW'][ob],0.);gr=np.where(cov,M['G'][ob],-1)
    wid=np.zeros((H,W),np.float32);cr=np.zeros((H,W),bool);fo=np.zeros((H,W),bool);so=np.where(cov,np.array([str(n) in SOFT for n in M['name']])[ob],False)
    for ax in (0,1):
        a=(slice(None),slice(None,-1)) if ax else (slice(None,-1),slice(None));b=(slice(None),slice(1,None)) if ax else (slice(1,None),slice(None))
        gap=np.abs(z[a]-z[b]);near=np.where(z[a]<z[b],lw[a],lw[b]);sil=cov[a]!=cov[b];do=ob[a]!=ob[b];dg=gr[a]!=gr[b]
        w=np.zeros_like(gap);w=np.where(do&~dg,np.interp(gap,[2.2,4.5,16,50],[0,.5,.95,1.6]),w);w=np.where(dg,np.interp(gap,[0,3,10,40,90],[.75,.9,1.15,1.6,1.9]),w)
        nd=(nr[a]*nr[b]).sum(-1);slope=np.minimum(np.abs(nr[a][...,2]),np.abs(nr[b][...,2]));jump=~do&cov[a]&cov[b]&(gap>5+4/np.maximum(slope,.12)/S);w=np.where(jump,np.interp(gap,[5,20,60],[.8,1.3,2.0]),w);w=np.where(~do&(nd<.62)&~jump,np.maximum(w,.6),w)
        w=w*near;w=np.where(sil,np.where(near<.01,0,np.maximum(near,.45)*sil_k),w)
        if seam is not None: w=np.where(sil&(np.where(cov[a],gr[a],gr[b])==np.where(cov[a],seam[b],seam[a])),w*SEAM,w)
        wid[a]=np.maximum(wid[a],w);wid[b]=np.maximum(wid[b],w);f=~do&~sil&(w>0);fo[a]|=f;fo[b]|=f;cr[a]|=f&so[a];cr[b]|=f&so[b]
    if info is not None: info['fold']=fo
    if cr.any(): # a fold's line that breaks up into dashes is no line: scraps of it shorter than a fold go
        n_,lab,st,_=cv2.connectedComponentsWithStats(cr.astype(np.uint8),connectivity=8);ln=np.where(cov,np.array([str(n) in DRAPED for n in M['name']])[ob],False);dr=np.bincount(lab.ravel(),ln.ravel(),n_)>.5*st[:,4];bad=np.maximum(st[:,2],st[:,3])<np.where(dr,48,11)*S;bad[0]=False;wid[bad[lab]&cr]=0
    # weight: heavier under and away from the light, thinner where it falls; the hand's own unevenness
    nv=nz2(W,H,38*S,3)*.75+nz2(W,H,11*S,4)*.5;wid*=np.clip(1.0+nv-.42*np.clip(cv2.blur(tn,(5,5))-.55,-.5,.6),.45,1.7)
    e=(wid>.05);dist,lab=cv2.distanceTransformWithLabels((~e).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    wl=np.zeros(lab.max()+1,np.float32);wl[lab[e]]=wid[e];ww=wl[lab]*ink*S*.60;ik=np.clip(ww-dist+.5,0,1)*np.clip(ww*1.6,0,1);ik[~cov&(dist>S*4)]=0
    return cov,ob,z,ik
DIST=4200.;HCAM=330.
def steady(M,ob,S):
    """how much of the hand's wobble each pixel gets: none along a ground blade, which must run dead straight"""
    t=np.array([n in ('blade','fuller','scabbard','chape','locket','saw blade') for n in M['name']]);m=np.where(ob>=0,t[np.maximum(ob,0)],False)
    if not m.any(): return 1.
    k=2*int(3*S)+1;m=cv2.dilate(m.astype(np.uint8),np.ones((k,k),np.uint8)).astype(np.float32);return 1-.94*cv2.GaussianBlur(m,(0,0),2.*S)
def render(M,T=None,yaw=0.,px=1.0,box=(-345,215,-22,822),light=NEUTRAL,ss=2,ink=1.,hatch=1.,smn=1600,info=False,raw=False,only=None,seam=None):
    """box x0 x1 y0 y1 in units at the figure's plane; px: picture pixels a unit"""
    Vv,N=skin(M,T)
    if yaw: R=turn(yaw,(0,0,0))[:3,:3].astype(np.float32);Vv=Vv@R.T;N=N@R.T
    F=M['F'];x0,x1,y0,y1=box;W=int(round((x1-x0)*px))*ss;H=int(round((y1-y0)*px))*ss;S=px*ss
    dz=DIST-Vv[:,2];k=DIST/dz;sx=((Vv[:,0]*k-x0)*S).astype(np.float32);sy=((y1-(HCAM+(Vv[:,1]-HCAM)*k))*S).astype(np.float32);iz=(1/dz).astype(np.float32)
    tri=np.empty((H,W),np.int32);b1=np.empty((H,W),np.float32);b2=b1.copy();dep=b1.copy();lib.raster(len(F),P(F),P(sx),P(sy),P(iz),W,H,P(tri),P(b1),P(b2),P(dep),0)
    L=Lt();L.K[:]=np.array(light['K'],float).ravel();key=nz(light['key']);L.key[:]=key;L.kcol[:]=light['kcol'];L.kk=light['kk'];L.amb=light['amb'];L.gain=light['gain'];L.px=px;L.hatch=hatch;L.grade=light['grade']
    u=nz(np.cross((0,1,0),key));v=np.cross(key,u);c=np.array([(x0+x1)/2,400,0.]);r=520.;q=Vv-c.astype(np.float32);s=smn/(2*r);o=c-(u+v)*r;U=((q@u.astype(np.float32)+r)*s).astype(np.float32);VV=((q@v.astype(np.float32)+r)*s).astype(np.float32);Dp=(q@key.astype(np.float32)+2000).astype(np.float32)
    st=np.empty((smn,smn),np.int32);sm=np.empty((smn,smn),np.float32);Fs=F if M.get('nc') is None or len(M['nc'])!=len(F) else np.ascontiguousarray(F[~M['nc']]);lib.raster(len(Fs),P(Fs),P(U),P(VV),P(Dp),smn,smn,P(st),None,None,P(sm),0);sm=np.where(st<0,-1e9,sm-2000).astype(np.float32)
    L.sm_o[:]=o;L.sm_u[:]=u;L.sm_v[:]=v;L.sm_w[:]=key;L.sm_s=s;L.sm_n=smn;L.sm_bias=2.2
    # D in the shader is measured from sm_o along key; bring both to the same zero
    sm+=float((c-o)@key);A=np.concatenate([Vv,N,M['V'],M['uv'],M['ao'][:,None],M['tb'][:,None],M['wr'][:,None]],1).astype(np.float32);A=np.ascontiguousarray(A)
    rgb=np.empty((H,W,3),np.float32);nr=rgb.copy();ps=rgb.copy();tn=np.empty((H,W),np.float32)
    lib.shade(W,H,P(tri),P(b1),P(b2),P(F),P(A),P(M['obj']),P(M['mat']),P(M['OB']),P(RAMP),P(sm),ctypes.byref(L),P(rgb),P(nr),P(ps),P(tn))
    cov,ob,z,ik=pen_line(tri,dep,M['obj'],M,nr,tn,S,ink,seam=seam)
    al=np.maximum(cov.astype(np.float32),ik);inkc=np.array([.062,.052,.052],np.float32)*(1 if light['grade']==0 else .8);out=rgb*(1-ik[...,None])+inkc*ik[...,None];out=np.dstack([out*al[...,None],al])
    # the hand is never quite steady
    amp=.55*S*steady(M,ob,S);mx=np.arange(W,dtype=np.float32)[None]+nz2(W,H,13*S,7)*amp*1.5;my=np.arange(H,dtype=np.float32)[:,None]+nz2(W,H,13*S,8)*amp*1.5;out=cv2.remap(out.astype(np.float32),np.broadcast_to(mx,(H,W)).astype(np.float32),np.broadcast_to(my,(H,W)).astype(np.float32),cv2.INTER_LINEAR)
    if ss>1: out=cv2.resize(out,(W//ss,H//ss),interpolation=cv2.INTER_AREA)
    if raw: return out,dict(z=z,ob=ob,ps=ps,nr=nr,tn=tn,V=Vv)
    return out
def over(im,bg):
    b=np.broadcast_to(np.array(bg,np.float32)/255,im.shape[:2]+(3,)) if np.ndim(bg)==1 else bg.astype(np.float32)/255;return np.clip((im[...,:3]+b*(1-im[...,3:]))*255,0,255).astype(np.uint8)
def save(p,a): cv2.imwrite(p,a[...,::-1])
if __name__=='__main__':
    M=pickle.load(open(D+'/../out/thane.pkl','rb'));t=time.time();im=render(M,px=1.5);print('s',time.time()-t);save(D+'/../out/a.png',over(im,(120,112,104)))
    ref=cv2.imread(D+'/../ref/full_grey.png')[...,::-1];h,w=im.shape[:2];ours=over(im,(120,112,104))
    # the drawing on the same frame: rig unit x = px-392, ground 822
    x0,y1=-345,822;c=ref[0:int(844*1.5),int((392+x0)*1.5):int((392+215)*1.5)]
    H=max(c.shape[0],h);pad=lambda a:np.pad(a,((0,H-a.shape[0]),(0,0),(0,0)),constant_values=112);save(D+'/../out/cmp.png',np.hstack([pad(c),pad(ours)]))
