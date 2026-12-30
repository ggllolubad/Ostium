"""What shaders/rig_solid.gdshader does, in numpy, for quick looks: a figure of rig_out.py standing in a room's measured light."""
import json,base64,zlib,numpy as np,cv2,os
R=os.path.abspath(os.path.dirname(__file__)+'/../../..')+'/'
LUM=np.array([.30,.55,.15],np.float32)
LAD=np.array([[.215,.22,.25],[.43,.43,.465],[.70,.70,.725],[1,1,1],[1.36,1.35,1.32]],np.float32);TH=[.17,.38,.62,.86]
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def tiles(room):
    d=json.load(open(R+f'data/rooms/{room}_stage.json'));t=d['tex'];a=np.frombuffer(zlib.decompress(base64.b64decode(t['z'])),np.float16).reshape(t['h'],t['w'],4).astype(np.float32);return a.reshape(8,t['h']//8,t['w'],4),d
def at(T,k,u,v): return cv2.remap(T[k],(np.asarray(u,np.float32)*48-.5),(np.asarray(v,np.float32)*16-.5),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def light(ch,K,flip=False,soft=.03,hatch=1.,sun=None,sat=.3,rink=(.04,.035,.04)):
    """ch: H W 12 of rig_out.bake. K: right left up down front, each H W 3. returns rgb"""
    nx,ny,bias,hat=[ch[...,i] for i in (4,5,6,7)];v=ch[...,8:12];nxs=-nx if flip else nx
    z2=np.clip(1-nx**2-ny**2,0,1);wr,wl=np.maximum(nxs,0)**2,np.maximum(-nxs,0)**2;wu,wd=np.maximum(-ny,0)**2,np.maximum(ny,0)**2
    vr,vl=(v[...,1],v[...,0]) if flip else (v[...,0],v[...,1]);ao=v[...,3];sh=lambda q:ss(.18,.82,q)
    L=(K[0]*(wr*sh(vr))[...,None]+K[1]*(wl*sh(vl))[...,None]+K[2]*(wu*sh(v[...,2]))[...,None]+K[3]*(wd*ao)[...,None]+K[4]*(z2*(.35*ao+.65*ao*(.25+.75*sh(np.maximum(np.maximum(vr,vl),v[...,2])))))[...,None])
    fill=sum(K[i] for i in range(5))/5;L=L+fill*(.10*ao)[...,None]
    E=(fill@LUM)[...,None];glow=0.
    if sun is not None: # (how much sun stands here H W, toward it (x right, y up, z away from us), its colour)
        q,S,sc=sun;S=np.array(S)*(1,1,-1);nz_=np.sqrt(z2);nd=np.maximum(nxs*S[0]-ny*S[1]+nz_*S[2]*.55,0);vs=(S[0]**2*(vr if S[0]>0 else vl)+S[1]**2*v[...,2])/(S[0]**2+S[1]**2);g=q*nd*sh(vs)*1.15;L=L+np.array(sc,np.float32)*g[...,None];glow=np.clip(g,0,1)
    l=(L@LUM)[...,None];t=.64*l[...,0]/np.maximum(E[...,0],.05)**.62*.82+bias
    c=np.ones(ch.shape[:2]+(3,),np.float32)*LAD[0]
    for i in range(4): k=ss(TH[i]-soft,TH[i]+soft,t)[...,None];c=c*(1-k)+LAD[i+1]*k
    metal=hat>.5;H=np.where(metal,(hat-.53)/.47,hat/.47);hd=ss(.50,.18,t)*hatch;ink=ss(H-.16,H+.10,hd)*(H<.97)*.72
    c=ch[...,:3]*c;c=c*(1-ink[...,None])+np.array([.075,.062,.06])*ink[...,None]
    tint=L/np.maximum(l,1e-3);ex=1.10*(E/.62)**.85+.30*np.asarray(glow)[...,None] if sun is not None else 1.10*(E/.62)**.85;o=c*tint*ex
    lm=(o@LUM)[...,None];o=lm+(o-lm)*np.clip(.62+sat*1.1,.7,1.08);o=np.array(rink)+o*(1-np.array(rink));return np.clip(o,0,1),t
def place(ch,room,x,feet=424.2,unit=.2971,px=None,flip=False,T=None):
    """stand it at x (painting units)"""
    T,d=(T or tiles(room));h,w=ch.shape[:2];ys=np.arange(h)/px;xs=np.arange(w)/px;X=x+((xs-w/px/2)*(-1 if flip else 1))*unit;Y=feet-(h/px-26-ys)*unit;U,V=np.meshgrid(X/1480,(Y-30)/416);V=np.clip(V,.032,.968)
    return light(ch,[at(T,k,U,V)[...,:3] for k in range(5)],flip,sun=(np.clip(at(T,6,U,V)[...,2],0,1),d['src']['sun'],d['src'].get('sunc',(1,1,1))),sat=d['sat'],rink=d['ink'])
