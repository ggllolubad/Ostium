"""The surface pass: a drawn part keeps its outline, place and bone; what lies inside the outline is swelled into a form and shaded as its stuff,
with the heroes' own rules (solid/pen.c). python3 surf.py parts.json outdir"""
import json,re,sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import spsolve
Z=3; KEY=np.array([-.55,.66,.55]);KEY=KEY/np.linalg.norm(KEY)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in (1,3,5)])
def path(d):
    P=[];t=re.findall(r'[MCLZ]|-?\d+\.?\d*',d);i=0;cur=None
    while i<len(t):
        if t[i] in 'MCL': m=t[i];i+=1;continue
        if t[i]=='Z': i+=1;continue
        if m=='C': q=[np.array([float(t[i+2*k]),float(t[i+2*k+1])]) for k in range(3)];i+=6;u=np.linspace(0,1,14)[1:,None];P+=list((1-u)**3*cur+3*(1-u)**2*u*q[0]+3*(1-u)*u*u*q[1]+u**3*q[2]);cur=q[2]
        else: cur=np.array([float(t[i]),float(t[i+1])]);i+=2;P.append(cur)
    return np.array(P)
_r=np.random.default_rng(7).random((512,512)).astype(np.float32)
def vn(x,y,s=0):
    x=x+s*17.31+1000;y=y+s*9.77+1000;X=np.floor(x).astype(int);Y=np.floor(y).astype(int);fx=x-X;fy=y-Y;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);g=lambda a,b:_r[b%512,a%512]
    return (g(X,Y)*(1-fx)+g(X+1,Y)*fx)*(1-fy)+(g(X,Y+1)*(1-fx)+g(X+1,Y+1)*fx)*fy
fb=lambda x,y,s=0:vn(x,y,s)*.53+vn(x*2.1,y*2.1,s+1)*.29+vn(x*4.3,y*4.3,s+2)*.18
def swell(m):
    """height of a skin blown up over the outline: a round cross-section in a strip, a dome in a disc"""
    k=max(1,int(np.ceil(max(m.shape)/260)));a=cv2.resize(m.astype(np.float32),None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA)>.5;a[[0,-1]]=0;a[:,[0,-1]]=0;I=-np.ones(a.shape,int);n=a.sum()
    if n<9: return np.zeros(m.shape)
    I[a]=np.arange(n);y,x=np.nonzero(a);R,C=[np.arange(n)],[np.arange(n)];D=[np.full(n,4.)]
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): j=I[y+dy,x+dx];o=j>=0;R.append(np.arange(n)[o]);C.append(j[o]);D.append(np.full(o.sum(),-1.))
    u=np.zeros(a.shape);u[a]=spsolve(csr_matrix((np.concatenate(D),(np.concatenate(R),np.concatenate(C))),(n,n)).tocsc(),np.full(n,2.));h=np.sqrt(np.maximum(u,0))*k;h=cv2.resize(h,m.shape[::-1],interpolation=cv2.INTER_CUBIC);return np.maximum(h,0)
def one(a):
    p,out=a;x0,y0=int(np.floor(p['bb'][0]))-4,int(np.floor(p['bb'][1]))-4;w,h=int(np.ceil(p['bb'][2]-p['bb'][0]))+9,int(np.ceil(p['bb'][3]-p['bb'][1]))+9;W,H=w*Z,h*Z;sd=p['i'];mat=p['mat']
    pts=path(p['d']);mk=np.zeros((H,W),np.uint8);cv2.fillPoly(mk,[np.round((pts-[x0,y0])*Z*16).astype(np.int32)],255,shift=4);m=mk>127
    if m.sum()<20: return
    X,Y=np.meshgrid(np.arange(W)/Z+x0,np.arange(H)/Z+y0);dist=cv2.distanceTransform(mk,cv2.DIST_L2,5)/Z;hh=swell(m)/Z
    cov=np.cov(np.stack([X[m],Y[m]]));ev,V=np.linalg.eigh(cov);ax=V[:,1];lon=np.sqrt(ev[1]/max(ev[0],1e-6));T=X*ax[0]+Y*ax[1];Q=X*-ax[1]+Y*ax[0]   # along it, across it
    size=hh.max();flat={'steel':.80,'blade':.45,'bronze':.80,'iron':.7,'mail':.8,'cloth':.42,'leather':.75}.get(mat,.6);z=hh*flat
    if p.get('ridge') is not None:
        R=np.zeros((H,W),np.uint8);cv2.polylines(R,[np.round((np.array([q[:2] for q in p['ridge']])-[x0,y0])*Z).astype(np.int32)],False,255,1);dr=cv2.distanceTransform(255-R,cv2.DIST_L2,5)/Z;z=z+9*np.exp(-dr/11)
    metal=mat in('steel','blade','bronze','iron')
    if metal: z=z+(fb(X*.022,Y*.022,sd)-.5)*min(3.4,size*.13)+(vn(X*.07,Y*.07,sd+5)-.5)*min(.42,size*.022)
    if mat=='blade': z=hh*.2+3.2*np.exp(-np.abs(Q-np.median(Q[m]))/2.2)
    if mat=='cloth':
        n=p.get('folds') or 6;wv=.9*(vn(X*.021,Y*.004,sd+3)-.5);t=np.clip((Y-Y[m].min())/max(np.ptp(Y[m]),1),0,1);cx=np.median(X[m]);sp=(X-cx)/(np.ptp(X[m])*(.80+.34*t))+.5;sp=np.nan_to_num(sp);q=(sp+.16*np.sin(sp*6.3+sd)+.12*wv)*n;am_=.45+.75*_r[np.floor(q).astype(int)%512,sd%512];f=np.abs(np.sin(q*np.pi))**.8*am_;z=z+f*(2.5+9.5*t**.7)*min(1,size/30)+(fb(X*.05,Y*.02,sd)-.5)*3
    if mat=='leather': z=z+(fb(X*.08,Y*.08,sd)-.5)*3.2
    z=cv2.GaussianBlur(z.astype(np.float32),(0,0),Z*.55);gx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3)/8*Z;gy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3)/8*Z;N=np.dstack([-gx,gy,np.ones_like(gx)]);N/=np.linalg.norm(N,axis=2,keepdims=True)   # y up
    # one light: open sky above and in front, the key from the upper left
    K=np.array([.56,.98,1.15,.44,.86,.5]);am=sum(np.maximum(s,0)**2*k for s,k in ((N[...,0],K[0]),(-N[...,0],K[1]),(N[...,1],K[2]),(-N[...,1],K[3]),(N[...,2],K[4])))
    kl=np.maximum(N@KEY,0)*.62;low=ss(0,1,(Y-Y[m].min())/max(np.ptp(Y[m]),1));tn=(am*.62*(1-.16*low)+kl)*.80;ink=np.zeros((H,W));soft=.026
    nz=fb(X*.045,Y*.045,sd)-.5;tn=tn+nz*(.055 if metal else .11);far=hx(p['c'])@[.3,.55,.15]
    if metal:
        R1=2*N[...,2]*N[...,1];R0=2*N[...,2]*N[...,0];R2=2*N[...,2]**2-1;tl=ss(.10,.42,np.abs(N[...,1]));env=.17*ss(.18,.50,R1-.18*R0)*(1-.5*ss(.78,.97,R1))-.24*(1-ss(.05,.26,np.abs(R1+.05)))*tl+.09*ss(-.25,-.6,R1)+(1-tl*.75)*(.24*np.exp(-((R0+.50)/.17)**2)-.17*np.exp(-((R0+.02)/.13)**2)-.20*np.exp(-((R0-.46)/.20)**2)+.13*ss(.74,.95,R0));hl=ss(.90,.965,R0*KEY[0]+R1*KEY[1]+R2*KEY[2]);tn=tn+(env+hl*.42)*(.8 if mat!='steel' else 1)-.15-.16*np.exp(-dist/max(2.5,size*.16))*np.clip(.35-(-N[...,0]*.55+N[...,1]*.66),0,1)
        # the edge is a turned roll: it takes the light above and drops it below
        if size>7 and mat!='blade':
            dx=cv2.Sobel(dist.astype(np.float32),cv2.CV_32F,1,0,ksize=5);dy=cv2.Sobel(dist.astype(np.float32),cv2.CV_32F,0,1,ksize=5);l=np.hypot(dx,dy)+1e-6;up=(dx*.55+dy*.75)/l;r_=np.exp(-((dist-2.6)/1.0)**2);tn=tn+r_*(.30*np.clip(up,0,1)+.10-.10*np.clip(-up,0,1));ink=np.maximum(ink,np.exp(-((dist-4.5)/.55)**2)*.60)
    if mat=='mail':
        P_,Qh=6.0,4.4;vv=Y/Qh;r0=np.floor(vv);best=np.full((H,W),9.);sh=np.zeros((H,W));done=np.zeros((H,W),bool);w_=np.zeros((H,W))
        for dr in(-1,0,1,2):
            row=r0+1-dr;odd=row%2;uu=X/P_+odd*.5;c0=np.floor(uu);be=np.full((H,W),9.);bs=np.zeros((H,W))
            for dc in(-1,0,1): fx=(uu-(c0+dc)-.5)*P_;fy=(vv-row-.5)*Qh;a_=fx/3.15;b_=fy/3.6;d=np.hypot(a_,b_);e=np.abs(d-.80);s_=-a_*.45+np.where(b_<0,.28,-.16)*np.abs(b_);k=e<be;be=np.where(k,e,be);bs=np.where(k,s_,bs)
            hit=(be<.235)&~done;w_=np.where(hit,1-ss(.15,.235,be),w_);sh=np.where(hit,bs-dr*.05,sh);done|=hit
        tn=np.where(done,tn+.10+sh*.5-(1-w_)*.3,tn*.35-.05);ink=np.maximum(ink,np.where(done,0,.55))
    if mat=='cloth': w1=.5+.5*np.sin(X*1.7*np.pi);w2=.5+.5*np.sin(Y*1.7*np.pi);tn=tn+(w1*w2-.25)*.12-.13;tn-=.10*ss(.35,.9,-N[...,1]);
    if mat=='leather': tn=tn-.04
    if mat=='bronze': # green where rain has run
        pass
    # five tones of its own colour
    c,dk,l=hx(p['c']),hx(p['dk']),hx(p['l']);R=[dk*.42+np.array([.012,.010,.014]),dk*.95,c*.98,c*.35+l*.65,np.clip(l*.80+np.array([.94,.96,.97])*(.24 if metal else .06),0,1)]
    col=np.broadcast_to(R[0],(H,W,3)).copy()
    for q,th in enumerate((.17,.38,.62,.86)): k=ss(th-soft,th+soft,tn)[...,None];col=col*(1-k)+R[q+1]*k
    if metal: # rust out of the low places and along the edges; pits; scratches
        n1=fb(X*.075,Y*.075,sd+8);n2=fb(X*.03,Y*.03,sd+9);th=(.735 if mat!='bronze' else .95)-.09*np.exp(-dist/5)-(n2-.5)*.25-.05*low;k=ss(th,th+.015,n1)*.66;zz=np.clip(.34+tn*.95,.28,1.25)[...,None];rr=np.where((n1>th+.06)[...,None],np.array([.45,.245,.15]),np.array([.33,.19,.135]));col=col*(1-k[...,None])+rr*zz*k[...,None]
        s_=vn(T*.02+Q*.10,Q*.02-T*.05,sd+4);k=ss(.80,.815,s_)*.55*ss(.35,.6,tn);col=col*(1-k[...,None])+np.array([.86,.86,.84])*k[...,None]
        g=5.4;GX,GY=np.floor(X/g),np.floor(Y/g);h1=_r[(GY.astype(int)*3+sd)%512,(GX.astype(int)*5+sd*7)%512];px=(GX+.2+.6*_r[(GX.astype(int)+sd)%512,GY.astype(int)%512])*g-X;py=(GY+.2+.6*_r[(GX.astype(int)+91)%512,GY.astype(int)%512])*g-Y;rr_=.35+.7*_r[GX.astype(int)%512,(GY.astype(int)+7)%512];k=(h1>.90)*(1-ss(rr_*.8,rr_,np.hypot(px,py)))*.75;col=col*(1-k[...,None])+np.array([.13,.085,.06])*k[...,None]
    if mat=='bronze': k=ss(.60,.66,fb(X*.05,Y*.016,sd+11)-.10*ss(.3,.8,tn))*.45;col=col*(1-k[...,None])+(np.array([.30,.45,.38])*np.clip(.3+tn*.9,.25,1.1)[...,None])*k[...,None]
    # the pen: strokes round the form, only in the dark
    amt={'steel':.42,'bronze':.42,'iron':.4,'blade':.2,'mail':0,'cloth':.40,'leather':.7}.get(mat,.6);hd=ss(.50,.18,tn)*amt
    if amt>0: s_=((T+z*.45) if metal else (Q*.8+X*.2))/3.5;s_=s_+(vn(Q*.09,T*.05,sd)-.5)*.8;i_=np.floor(s_);e=np.abs(s_-i_-.5)*2;br=vn((Q if metal else T)*.075+_r[(i_.astype(int))%512,5]*40,i_*1.7);wd=hd*.62*ss(.30,.5,br);ink=np.maximum(ink,(1-ss(wd-.18,wd+.02,e))*(wd>.03)*.85)
    ink=np.clip(ink,0,1)[...,None];col=col*(1-ink)+np.array([.075,.062,.06])*ink
    cv2.imwrite(f'{out}/{p["i"]}.png',(np.clip(col[...,::-1],0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
    P=json.load(open(sys.argv[1]));O=os.path.abspath(sys.argv[2]);os.makedirs(O,exist_ok=True);[os.remove(f'{O}/{f}') for f in os.listdir(O)]
    with ProcessPoolExecutor(2) as ex: list(ex.map(one,[(p,O) for p in P]))
    print(len(os.listdir(O)),'surfaces shaded')
