"""A solid figure as the game's cut-out layers, WITHOUT any light of its own (Cole, 2026-12-30: the room lights them, where they stand).

python3 rig_out.py <base|last_bastion> [px a rig unit]     needs OUT=<dir with <name>.pkl>; writes OUT/rig_<name>/...

Each bone gives one layer (or two, where it passes both behind and before another), and each layer three pictures:
  <layer>.webp      its own colour, ink lines in it, alpha
  <layer>_n.webp    rg: which way the surface looks (screen right, screen down); b: what the stuff adds to the tone; a: how dark it must get before the
                    pen hatches here (lower half: other stuffs, upper half: metal)
  <layer>_v.webp    how much light reaches here from the right (r), the left (g), above (b), and from the front and below (a): real shadows of the whole solid
shaders/rig_solid.gdshader puts the room's light on it and draws the tones and the hatching from that."""
import sys,os,json,pickle,numpy as np,cv2,ctypes
import show
from show import lib,P,Lt,RAMP,DIST,HCAM,nz,nz2,NEUTRAL
OX,GY=270.,790.          # the canvas: x = OX + x, y = GY - y, in rig units (600 x 820)
RS=.6                    # the game's stored units
INK=np.array([.062,.052,.052],np.float32)
def shadow(M,d,smn,F=None):
    """a shadow map toward d, of the faces F"""
    Vv=M['V'];F=(M['F'] if M.get('nc') is None else np.ascontiguousarray(M['F'][~M['nc']])) if F is None else F;key=nz(d);u=nz(np.cross((0,1,0),key) if abs(key[1])<.98 else np.cross((0,0,1),key));v=np.cross(key,u);c=np.array([50.,350,0.]);r=540.;q=Vv-c.astype(np.float32);s=smn/(2*r);o=c-(u+v)*r
    U=((q@u.astype(np.float32)+r)*s).astype(np.float32);W=((q@v.astype(np.float32)+r)*s).astype(np.float32);D=(q@key.astype(np.float32)+2000).astype(np.float32);st=np.empty((smn,smn),np.int32);sm=np.empty((smn,smn),np.float32)
    lib.raster(len(F),P(F),P(U),P(W),P(D),smn,smn,P(st),None,None,P(sm),0);sm=np.where(st<0,-1e9,sm-2000+float((c-o)@key)).astype(np.float32);return [a.astype(np.float32) for a in (o,u,v,key)]+[float(s),sm]
def cone(d,n,deg,seed=3):
    r=np.random.default_rng(seed);d=nz(d);a=nz(np.cross(d,(0,1,.3)));b=np.cross(d,a);t=np.tan(np.radians(deg));o=[]
    for i in range(n): q=np.sqrt((i+.5)/n)*t;f=i*2.39996+r.random()*.2;o.append(nz(d+a*np.cos(f)*q+b*np.sin(f)*q))
    return o
SIDES=[(.90,.28,.42),(-.90,.28,.42),(0,.88,.48)]
def maps(M,n=9,deg=11,smn=1700,F=None): return [[shadow(M,d,smn,F) for d in cone(D,n,deg)] for D in SIDES]
def reach(pos,nr,mp,cov):
    f=np.ascontiguousarray(pos[cov],np.float32);g=np.ascontiguousarray(nr[cov],np.float32);o=np.zeros(cov.shape+(3,),np.float32)
    for k,l in enumerate(mp):
        a=np.zeros(len(f),np.float32)
        for q in l: lib.vis(ctypes.c_long(len(f)),P(f),P(g),P(q[5]),P(q[0]),P(q[1]),P(q[2]),P(q[3]),ctypes.c_float(q[4]),q[5].shape[0],ctypes.c_float(2.4),ctypes.c_float(1/len(l)),P(a))
        o[...,k][cov]=a
    return o
def bake(M,keep,px,box,mp,ss=2,ink=.85,sil=1.25,under=None,alone=None,seam=None,tidy=0.,mend=None,lift=None,floor=None,feather=0.,soft=None,whole_=(),spare=(),bare=None,line=None,dash=0.,wipe=()):
    """the faces `keep` (mask) as channels: rgb a | nx ny bias hatch | right left above open (picture not premultiplied).
    bare=(openness a vertex, shadow maps, both of this layer standing alone, mask of what the layers over it cover): returns the same once more as third, plain: see unseen() below"""
    F=np.ascontiguousarray(M['F'][keep]);obj=np.ascontiguousarray(M['obj'][keep]);mat=np.ascontiguousarray(M['mat'][keep]);Vv=M['V'];N=M['N'];x0,x1,y0,y1=box;W=int(round((x1-x0)*px))*ss;H=int(round((y1-y0)*px))*ss;S=px*ss
    k=DIST/(DIST-Vv[:,2]);sx=((Vv[:,0]*k-x0)*S).astype(np.float32);sy=((y1-(HCAM+(Vv[:,1]-HCAM)*k))*S).astype(np.float32);iz=(k/DIST).astype(np.float32);tri=np.empty((H,W),np.int32);b1=np.empty((H,W),np.float32);b2=b1.copy();dep=b1.copy();lib.raster(len(F),P(F),P(sx),P(sy),P(iz),W,H,P(tri),P(b1),P(b2),P(dep),0)
    zz=np.where(tri>=0,1/np.maximum(dep,1e-9),1e6).astype(np.float32)
    if under is not None: # what lies inside a layer drawn before this one (a sleeve's end in the chest) is not drawn at all, or it would lie on top of it
        hid=(under<zz-1.5)&(tri>=0);hid=(cv2.GaussianBlur(hid.astype(np.float32),(0,0),2.2*S)>.5*cv2.GaussianBlur((tri>=0).astype(np.float32),(0,0),2.2*S))&(tri>=0)&(under<zz+4.);   # along a smooth curve: a ragged one shows as a tear when the limb moves
        if tidy: # a scrap that the cut leaves by itself hangs in the air when the limb moves: it goes too
            n_,lab,st,_=cv2.connectedComponentsWithStats(((tri>=0)&~hid).astype(np.uint8),connectivity=8);t_=np.zeros(n_,bool);t_[np.unique(lab[cv2.dilate(hid.astype(np.uint8),np.ones((5,5),np.uint8))>0])]=True;t_&=st[:,4]<tidy*S*S;t_[0]=False;hid|=t_[lab];rem=((tri>=0)&~hid).astype(np.uint8);k_=int(4.5*S)|1;thin=(rem>0)&(cv2.morphologyEx(rem,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k_,k_)))==0)&(cv2.dilate(hid.astype(np.uint8),np.ones((k_,k_),np.uint8))>0);hid|=thin   # and so do the splinters along it
        tri[hid]=-1;dep[hid]=0;np.minimum(under,np.where(hid,1e6,zz),out=under)
    L=Lt();L.K[:]=np.array(NEUTRAL['K'],float).ravel();L.key[:]=nz(NEUTRAL['key']);L.kcol[:]=(1,1,1);L.kk=.6;L.amb=.6;L.gain=1;L.px=px;L.hatch=1;L.grade=0;L.sm_n=0
    # what grime and dark a hollow has of its own must not come from a limb that will swing away: colour and tone from the figure without it
    A=np.ascontiguousarray(np.concatenate([Vv,N,Vv,M['uv'],(M['ao'] if alone is None else alone[1])[:,None],M['tb'][:,None],M['wr'][:,None]],1).astype(np.float32));rgb=np.empty((H,W,3),np.float32);nr=rgb.copy();ps=rgb.copy();tn=np.empty((H,W),np.float32);bk=np.zeros((H,W,10),np.float32)
    lib.baketo(P(bk));lib.shade(W,H,P(tri),P(b1),P(b2),P(F),P(A),P(obj),P(mat),P(M['OB']),P(RAMP),None,ctypes.byref(L),P(rgb),P(nr),P(ps),P(tn));lib.baketo(None)
    nf={};cov,ob,z,ik=show.pen_line(tri,dep,obj,M,nr,np.clip(tn,0,1),S,ink,sil,seam,nf);
    for x_0,x_1,y_0,y_1 in wipe: # a fold's line that stops short of a belt and begins again: it thins out between these heights, and below there is none
        fm=(cv2.dilate(nf['fold'].astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(4.4*S)|1,)*2))>0)&cov&(cv2.erode(cov.astype(np.uint8),np.ones((int(3*S)|1,)*2,np.uint8))>0);X_=(np.arange(W)+.5)/S+x0;Y_=y1-(np.arange(H)+.5)/S;fm&=((X_>x_0)&(X_<x_1))[None]&(Y_<y_1)[:,None]
        if fm.any(): D_=cv2.distanceTransform((ik>.3).astype(np.uint8),cv2.DIST_L2,5);r_=np.clip((Y_-y_0)/(y_1-y_0),0,1)[:,None];hw=float(np.percentile(D_[fm&(ik>.3)],95)) if (fm&(ik>.3)).any() else 1.;ik=np.where(fm,np.minimum(ik,np.clip(D_-(1-r_)*(hw+1.)+r_,0,1)),ik).astype(np.float32)
    al=np.maximum(cov.astype(np.float32),ik);v=reach(ps,nr,mp,cov)
    if alone is not None: # the same without the limbs that will move away: (shadow maps, openness a vertex)
        A2=A.copy();A2[:,11]=M['ao'];bk2=np.zeros_like(bk);lib.baketo(P(bk2));t2=np.empty_like(tn);q1,q2,q3=rgb.copy(),nr.copy(),ps.copy();lib.shade(W,H,P(tri),P(b1),P(b2),P(F),P(A2),P(obj),P(mat),P(M['OB']),P(RAMP),None,ctypes.byref(L),P(q1),P(q2),P(q3),P(t2));lib.baketo(None);v2=np.dstack([reach(ps,nr,alone[0],cov),bk[...,5]]);bk[...,5]=bk2[...,5]
    if bare is not None:
        ao_,mp_,hid=bare;A3=A.copy();A3[:,11]=ao_;q1,q2,q3,t2=rgb.copy(),nr.copy(),ps.copy(),np.empty_like(tn);rg=[];b3=np.zeros_like(bk)
        for st in (None,np.array([[0,0,-900,0,1,0,0,0]],np.float32)): # with its stains and without
            if st is not None: lib.stains(1,P(st))
            lib.baketo(P(b3));lib.shade(W,H,P(tri),P(b1),P(b2),P(F),P(A3),P(obj),P(mat),P(M['OB']),P(RAMP),None,ctypes.byref(L),P(q1),P(q2),P(q3),P(t2));lib.baketo(None);rg.append(q1.copy())
        n_,lab=cv2.connectedComponents(((np.abs(rg[0]-rg[1]).max(2)>.02)&cov).astype(np.uint8),connectivity=8);sn=np.bincount(lab[~hid],minlength=n_)>3*S*S;sn[0]=False;pr=np.where(sn[lab][...,None],rg[0],rg[1]).astype(np.float32)   # a stain that is seen in part goes on; one nobody sees is not there
        pv=reach(ps,nr,mp_,cov);al2,pi,ps2=scraps(cov,ik,nf['fold'],hid,S);del q1,q2,q3,t2,rg,A3,lab,sn,ps2
        if dash: # a fold that breaks up into dashes beside what is covered: they go, also where one sees them at rest
            n_,lab,st,_=cv2.connectedComponentsWithStats((ik>.3).astype(np.uint8),connectivity=8);k_=np.bincount(lab.ravel(),minlength=n_);nh=cv2.dilate(hid.astype(np.uint8),np.ones((int(18*S)|1,)*2,np.uint8))>0
            go_=(np.bincount(lab.ravel(),nf['fold'].ravel(),n_)>.1*k_)&(np.hypot(st[:,2],st[:,3])<dash*S)&(np.bincount(lab[nh],minlength=n_)>.5*k_)&(np.bincount(lab[~cov],minlength=n_)<1);go_[0]=False;m_=cv2.dilate(go_[lab].astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2*S)|1,)*2))>0;m_&=~((ik>.3)&~go_[lab]);ik=np.where(m_,0,ik).astype(np.float32);pi=np.where(m_,0,pi).astype(np.float32);al=np.maximum(cov.astype(np.float32),ik)
    if mend is not None: # the ball in a sleeve's or stocking's bend, and the cloth just by a cut, stood in the dark inside each other: when the joint opens, the limb over it goes on there
        O_=np.where(tri>=0,obj[tri],0);jo,lg=mend;gp=M['G'][O_];jm=(tri>=0)&jo[O_];kn=lambda u:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2*u*S)|1,)*2);dl=lambda m,u:cv2.dilate(m.astype(np.uint8),kn(u))>0
        gs=np.unique(np.r_[gp[jm],M['G'][lg]]);jm=dl(jm,6.) if jm.any() else jm
        if seam is not None and lg.any(): jm|=dl(np.isin(seam,np.unique(M['G'][lg])),6.)&np.isin(gp,M['G'][lg])
        jm&=(tri>=0)&np.isin(gp,gs)&~np.isin(gp,list(whole_))
        for (ex,ey),r_ in spare: yy,xx=np.mgrid[0:H,0:W].astype(np.float32);jm&=np.hypot((xx+.5)/S+x0-ex,y1-(yy+.5)/S-ey)>r_
        src=(tri>=0)&np.isin(gp,gs)&~jm;ik_=(tri>=0)&np.isin(mat[np.maximum(tri,0)],(49,50,51,52,53,54,60,61,62,63,64,65,68,69));jm&=~ik_;src&=~ik_   # ink in the skin is neither smeared over the joint nor wiped off it
        if jm.any() and src.any():
            d,lab=cv2.distanceTransformWithLabels((~src).astype(np.uint8),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(src);ix=np.zeros(lab.max()+1,np.int64);ix[lab[ys,xs]]=ys*W+xs;J_=ix[lab];w_=(cv2.GaussianBlur(jm.astype(np.float32),(0,0),1.5*S)*jm)[...,None]
            def go(a): e=np.where((jm|(tri<0))[...,None],a.reshape(H*W,-1)[J_],a).astype(np.float32);return (a*(1-w_)+np.dstack([cv2.GaussianBlur(e[...,i],(0,0),2.2*S) for i in range(e.shape[2])])*w_).astype(np.float32)
            rgb=go(rgb);bk[...,3:8]=go(np.ascontiguousarray(bk[...,3:8]));v=go(v)
            if alone is not None: v2=go(v2)
            if bare is not None: pr=go(pr);b3[...,3:8]=go(np.ascontiguousarray(b3[...,3:8]));pv=go(pv)
    if floor is not None: # (objects, (from this height, to this one), how open, tone): where another layer's shadow at rest would stay behind when the body leans away from it
        w_=((tri>=0)&floor[0][np.where(tri>=0,obj[tri],0)])*np.clip((floor[1][0]-ps[...,1])/(floor[1][0]-floor[1][1]),0,1);w_=w_.astype(np.float32)[...,None]*floor[2];v=np.maximum(v,w_);bk[...,5]=np.maximum(bk[...,5],w_[...,0]);bk[...,3]+=w_[...,0]*floor[3]
        if bare is not None: pv=np.maximum(pv,w_);b3[...,3]+=w_[...,0]*floor[3]
        if alone is not None:
            if len(floor)>4: w_=(((tri>=0)&floor[0][np.where(tri>=0,obj[tri],0)])*np.clip((floor[4][0]-ps[...,1])/(floor[4][0]-floor[4][1]),0,1)).astype(np.float32)[...,None]*floor[2]   # other heights for when it has swung away
            v2=np.maximum(v2,w_)
    if lift is not None: # the inside of a cape or a mantle's far half, seen when the arm before it goes down: cloth in shade, not a hole
        w_=(cv2.GaussianBlur(((tri>=0)&(ps[...,2]<lift[0])).astype(np.float32),(0,0),1.*S)*(tri>=0))[...,None]*lift[1];v=np.maximum(v,w_).astype(np.float32);bk[...,5]=np.maximum(bk[...,5],w_[...,0]);bk[...,3]+=w_[...,0]/lift[1]*lift[2]
        if bare is not None: b3[...,3]+=w_[...,0]/lift[1]*lift[2]
        if alone is not None: v2=np.maximum(v2,w_).astype(np.float32)
    if soft: # a joint of one stuff (RIGS 'soft'): the round end of the piece on top thins out from the joint on, over the same cloth or skin of the piece below, whose line shows through where the bend brings it to the outside
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
        if bare is not None: # a dash left of its outline in there (the line of the piece below runs on under it) is a nick when the joint bends
            zn=np.zeros((H,W),bool)
            for (ex,ey),(dx,dy),ln,gs_ in soft: zn|=np.abs((((xx+.5)/S+x0-ex)*dx+(y1-(yy+.5)/S-ey)*dy)+ln/2)<ln/2+9.
            n_,lab,st,_=cv2.connectedComponentsWithStats((ik>.3).astype(np.uint8),connectivity=8);k_=np.bincount(lab.ravel(),minlength=n_);nk=(np.hypot(st[:,2],st[:,3])<11*S)&(np.bincount(lab[zn],minlength=n_)>=k_)&(np.bincount(lab[~cov],minlength=n_)>.3*k_);nk[0]=False
            if nk.any(): m_=cv2.dilate(nk[lab].astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2.4*S)|1,)*2))>0;m_&=~((ik>.3)&~nk[lab]);ik=np.where(m_,0,ik).astype(np.float32);al=np.where(m_,cov,al).astype(np.float32);pi=np.where(m_,0,pi).astype(np.float32);al2=np.where(m_,np.minimum(al2,cov),al2).astype(np.float32)
        for (ex,ey),(dx,dy),ln,gs_ in soft: q_=np.clip((((xx+.5)/S+x0-ex)*dx+(y1-(yy+.5)/S-ey)*dy)/ln+1,0,1);th_=np.where(np.isin(M['G'][np.where(tri>=0,obj[tri],0)],gs_)|(tri<0),q_*q_*(3-2*q_),1.).astype(np.float32);al=al*th_;al2=al2*th_ if bare is not None else None
    if feather and seam is not None and mend is not None and mend[1].any(): # the lower half of a limb fades out over the end of the upper one, which goes on under it: no line and no step of tone at the cut, however far the joint bends
        e_=(tri<0)&np.isin(seam,np.unique(M['G'][mend[1]]))
        if e_.any(): th_=np.where(np.isin(M['G'][np.where(tri>=0,obj[tri],0)],np.unique(M['G'][mend[1]]))|(tri<0),np.clip((cv2.distanceTransform((~e_).astype(np.uint8),cv2.DIST_L2,5)-1.)/((feather if line is None else np.where(tri<0,line,feather))*S),0,1),1.).astype(np.float32);al=al*th_;al2=al2*th_ if bare is not None else None
    c=rgb*(1-ik[...,None])+INK*ik[...,None];hat=np.clip(bk[...,4],0,1)*.47;hat=np.where(bk[...,9]>.5,hat+.53,hat);hat=np.where(ik>.5,.47,hat)
    ch=np.dstack([c*al[...,None],al,bk[...,6],-bk[...,7],np.where(ik>.6,0,bk[...,3]),hat,v,bk[...,5]]+([v2] if alone is not None else [])).astype(np.float32);nc=ch.shape[2]
    if bare is not None:
        c=pr*(1-pi[...,None])+INK*pi[...,None];hat=np.clip(b3[...,4],0,1)*.47;hat=np.where(b3[...,9]>.5,hat+.53,hat);hat=np.where(pi>.5,.47,hat)
        ch=np.dstack([ch,np.dstack([c*al2[...,None],al2,b3[...,6],-b3[...,7],np.where(pi>.6,0,b3[...,3]),hat,pv,b3[...,5]])]).astype(np.float32);nc=ch.shape[2]
    rgb=bk=nr=ps=tn=v=c=hat=b1=b2=dep=zz=A=None
    if alone is not None: v2=bk2=None
    if bare is not None: pr=b3=pv=al2=pi=None
    if cov.any(): # beyond the edge the surface goes on, so that nothing bleeds in when the picture is scaled
        d,lab=cv2.distanceTransformWithLabels((~cov).astype(np.uint8),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(cov);ix=np.zeros(lab.max()+1,np.int64);ix[lab[ys,xs]]=ys*W+xs;k_=np.r_[4:nc] if bare is None else np.r_[4:nc-12,nc-8:nc];lab=ix[lab]
        for i in range(0,len(k_),4): q=k_[i:i+4];ch[...,q]=ch[...,q].reshape(-1,len(q))[lab]   # a few channels at a time, or it takes gigabytes
    amp=.55*S*show.steady(M,ob,S);mx=np.broadcast_to(np.arange(W,dtype=np.float32)[None]+nz2(W,H,13*S,7)*amp*1.5,(H,W)).astype(np.float32);my=np.broadcast_to(np.arange(H,dtype=np.float32)[:,None]+nz2(W,H,13*S,8)*amp*1.5,(H,W)).astype(np.float32)
    for i in range(0,nc,4): ch[...,i:i+4]=cv2.remap(ch[...,i:i+4],mx,my,cv2.INTER_LINEAR)
    z=cv2.remap(np.where(cov,z,1e6).astype(np.float32),mx,my,cv2.INTER_NEAREST)
    if ss>1: ch=np.dstack([cv2.resize(ch[...,i:i+4],(W//ss,H//ss),interpolation=cv2.INTER_AREA) for i in range(0,nc,4)]);z=z[ss//2::ss,ss//2::ss]
    ch[...,:3]/=np.maximum(ch[...,3:4],1e-4)
    if bare is not None: p_=ch[...,-12:].copy();p_[...,:3]/=np.maximum(p_[...,3:4],1e-4);return ch[...,:-12],z,p_
    return ch,z
# ---- what is not seen at rest (RIGS unseen=True; found by the grader on all eight, 2026-12-31). A swing or a bend uncovers it, and it carried what belongs to the rest pose: the shade and the dirt of the pieces that lay on it, blood that nobody had seen, lines
# that broke up where no one looked, slivers that are all ink. Each layer is therefore baked twice, the second time standing alone and plain; where the layers over it cover it at rest, the second takes the first's place: the tone goes on from the edge that is
# seen and only then becomes the plain one, so no line is left where the cover lay. At rest nothing changes. hidden.py finds what is still wrong there. dict(ends=(bones)): a soft joint's two ends are plain although they are seen (their own shade lay in the joint).
def scraps(cov,ik,fold,hid,S):
    """the ink and the edge of what is not seen: (alpha, ink, cover). An outline stays, a line between two pieces stays; a fold's line stays only where it goes on from one that is seen (a dash of which a dot is seen is none); short scraps, islands and slivers with no colour between their lines go"""
    el=lambda u:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2*u*S)|1,)*2);u8=lambda m:m.astype(np.uint8);al=np.maximum(cov.astype(np.float32),ik)
    col=cov&(ik<.35);n_,lab,st,_=cv2.connectedComponentsWithStats(u8(col),connectivity=4);bad=(st[:,4]<9*S*S)&(np.bincount(lab[~hid],minlength=n_)==0);bad[0]=False;col&=~bad[lab]
    core=cv2.morphologyEx(u8(col),cv2.MORPH_OPEN,el(.7));near=cv2.dilate(core,el(2.6))>0;drop=hid&(al>0)&~near
    n_,lab,st,_=cv2.connectedComponentsWithStats(u8((al>.3)&~drop),connectivity=8);isl=(st[:,4]<240*S*S)&(np.bincount(lab[~hid],minlength=n_)==0)&(st[:,4]<.2*st[1:,4].max(initial=1));isl[0]=False;drop|=cv2.dilate(u8(isl[lab]),el(.8)).astype(bool)&hid
    if drop.any(): k=cv2.GaussianBlur(drop.astype(np.float32),(0,0),.45*S);al=al*np.clip(1.4-1.9*k,0,1)*(~drop)
    ed=cv2.distanceTransform(u8(al>.5),cv2.DIST_L2,5);out=ed<1.7*S;I=(ik>.3)&~out;n_,lab,st,_=cv2.connectedComponentsWithStats(u8(I),connectivity=8);k=np.bincount(lab.ravel(),minlength=n_).astype(float);vs=np.bincount(lab[~hid],minlength=n_);seen=(vs>0)&((np.hypot(st[:,2],st[:,3])>=40*S)|(vs>.35*k));tch=np.bincount(lab[ed<2.4*S],minlength=n_)>0;fs=np.bincount(lab.ravel(),fold.ravel(),n_);fd=fs>.1*k
    go=~seen&((fd)|((np.hypot(st[:,2],st[:,3])<24*S)&~tch&(fs>0)));go[0]=False;m=cv2.dilate(u8(go[lab]),el(.9)).astype(bool)&~(out&~go[lab])&hid;return al.astype(np.float32),np.where(m,0,ik).astype(np.float32),cov
def covered(M,b,ORDER_,sel,WH,solid,SO,px,box,ss):
    """{layer: mask of what the layers over it cover at rest}, roughly and before anything is baked"""
    W,H=WH;S=px*ss;x0,x1,y0,y1=box;Vv=M['V'];k=DIST/(DIST-Vv[:,2]);sx=((Vv[:,0]*k-x0)*S).astype(np.float32);sy=((y1-(HCAM+(Vv[:,1]-HCAM)*k))*S).astype(np.float32);iz=(k/DIST).astype(np.float32);un=np.full((H,W),1e6,np.float32);cv=[]
    for name,bone in ORDER_:
        F=np.ascontiguousarray(M['F'][sel(name,bone)]);t=np.empty((H,W),np.int32);d=np.empty((H,W),np.float32);lib.raster(len(F),P(F),P(sx),P(sy),P(iz),W,H,P(t),None,None,P(d),0);zz=np.where(t>=0,1/np.maximum(d,1e-9),1e6).astype(np.float32);c=(t>=0)&((zz<un+1.5) if name not in solid else True);un=np.minimum(un,np.where(c,zz,1e6)) if name not in solid else un
        for q in SO:
            if q[0]==bone: (ex,ey),(dx,dy),ln=q[2:5];yy,xx=np.mgrid[0:H,0:W].astype(np.float32);c&=(((xx+.5)/S+x0-ex)*dx+(y1-(yy+.5)/S-ey)*dy)/ln>-.15
        cv.append(c)
    o={};up=np.zeros((H,W),bool)
    for (name,_),c in list(zip(ORDER_,cv))[::-1]: o[name]=cv2.erode(up.astype(np.uint8),np.ones((3,3),np.uint8))>0;up|=c
    return o
def unseen(Z,ZS,px,calm=False):
    """Z: [(name, z, channels, the plain ones, mask of an end that is plain though seen, or None, mask of the joints whose shade goes when they open, or None)] of the whole canvas, cropped (y0, x0) -> the channels as the game gets them"""
    H=max(y+c.shape[0] for _,_,(y,x),c,_,_,_ in Z);W=max(x+c.shape[1] for _,_,(y,x),c,_,_,_ in Z);up=np.zeros((H,W),np.float32);R={};u8=lambda m:m.astype(np.uint8)
    for i in sorted(range(len(Z)),key=lambda i:-Z[i][1]):
        name,z,(y,x),c,p,e,j2=Z[i];c=c.astype(np.float32);p=p.astype(np.float32);h,w=c.shape[:2];cv=up[y:y+h,x:x+w].copy();a1=c[...,3];up[y:y+h,x:x+w]=1-(1-cv)*(1-a1);H_=cv>.97;d=cv2.distanceTransform(np.pad(u8(H_),1),cv2.DIST_L2,5)[1:-1,1:-1]/px   # the canvas' own rim is no cover
        ss_=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));w1=ss_(.7,3.6,d);w0=ss_(.7,1.8,d);vis=(a1>.5)&~H_;hd=(p[...,3]>.5)&H_
        if calm and vis.sum()>40*px*px and hd.any(): # what is bared is lit no more than what one sees of the same piece when the limb is away: a thigh behind a coat stays in its shade
            kc=[min(1.,max(.35,float(c[...,-4+i][vis].mean())/max(float(p[...,8+i][hd].mean()),1e-3))) for i in range(4)];p[...,8:12]*=np.float32(kc)
        v=p[...,8:12].copy()
        if vis.any():
            _,lab=cv2.distanceTransformWithLabels(u8(~vis),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(vis);ix=np.zeros(lab.max()+1,np.int64);ix[lab[ys,xs]]=ys*w+xs
            far=ss_(2.,17.,d)[...,None];pl=v
            def on(q): n=q.reshape(-1,4)[ix[lab]].astype(np.float32);n=cv2.GaussianBlur(n,(0,0),3.*px);return n*(1-far)+pl*far
        else: on=lambda q:v
        if e is not None: # an end in its joint takes the light of the limb it belongs to, and no hatching: its round turns away from it in there and would be one black spot
            q=(1-e)*(p[...,3]>.6);bl=lambda m:cv2.GaussianBlur(m.astype(np.float32),(0,0),8.*px);b2=lambda m:cv2.GaussianBlur(m.astype(np.float32),(0,0),26.*px)*1e-3;d_=np.maximum(bl(q)+b2(q),1e-9)[...,None];g_=lambda m:np.dstack([bl(m[...,i]*q)+b2(m[...,i]*q) for i in range(m.shape[2])])/d_   # b2: the crown of a round end lies out of the first one's reach, and was black
            e3=e[...,None];p[...,4:7]=p[...,4:7]*(1-e3)+g_(p[...,4:7])*e3;p[...,8:12]=p[...,8:12]*(1-e3)+g_(p[...,8:12])*e3;p[...,7]=p[...,7]*(1-e)+np.where(p[...,7]>.5,1.,.47)*e;v=p[...,8:12].copy();w1=np.maximum(w1,e);w0=np.maximum(w0,e)
        a2=p[...,3];a=a1*(1-w1)+a2*w1;o=c.copy();k=np.maximum(a,1e-4);o[...,:3]=(c[...,:3]*(a1*(1-w1))[...,None]+p[...,:3]*(a2*w1)[...,None])/k[...,None];o[...,3]=a;o[...,4:8]=c[...,4:8]*(1-w1[...,None])+p[...,4:8]*w1[...,None]
        for j in range(8,c.shape[2],4): q=c[...,j:j+4];g=on(q);g=g if e is None else g*(1-e[...,None])+v*e[...,None];o[...,j:j+4]=q*(1-w0[...,None])+g*w0[...,None]
        if j2 is not None and c.shape[2]>12: o[...,12:16]=o[...,12:16]*(1-j2[...,None])+v*j2[...,None]   # what is seen by the joint at rest keeps its shade there, and loses it as the joint opens (the shader goes from one to the other)
        R[name]=o
    return R
def lifted(C,get,J,px,box):
    """RIGS lifted=dict(..): a cape's piece over the near arm that is the cape itself at rest and a fold with a round hem when the arm goes up. All of it is taken out of the finished picture of the cape, so at rest nothing is seen of it: no line, no other tone. Needs unseen with the fold's bones.
    cape, fold, under, arm: names of the layers of the cape, of the fold (after the arm; own=True: what is sewn on the fold's own layer, stars, stays), of its outline (before the cape: the line shows only where the arm carries it past the cape's edge), and of the upper arm. strip, bone: name and bone of a new layer between arm and fold: the cape's hem before and behind the fold, staying
    with the body, so that the hem runs on when the arm goes down or back. cap: corners (units down the arm, units across, + in front) of the fold; inset: how far it stays inside the cape's edge; round: the smallest round of its corners (the grader's "hand's breadth"). front: ((down, across), (down, across)) the strip's front edge; rear: how far behind. cut: (down, across, a, b, length): the arm's top corner behind thins out under the cape.
    hem=(from, to): down the arm between these the fold takes over the cape's own edge instead of keeping `inset` away from it: the lifted piece has the cape's hem, one line, and nothing of the cape lies over the sleeve below it. cap must then reach past the hem, its corners outside the sleeve; leave out front and rear, bone = the fold's. For a hem that runs straight across the arm (the Elementalist); a slanted one (the Prismatic) makes a point of it: front, rear and a strip there.
    The fold's line is drawn in the second half of its light only: it comes with the turn of the arm. -> {layer: channels}"""
    from solid import spline
    S=np.asarray(J['upperarm_n'],float)[:2];E=np.asarray(J['forearm_n'],float)[:2];d=(E-S)/np.linalg.norm(E-S);e=np.array([-d[1],d[0]]);e=e if e[0]>0 else -e;cape=get(C['cape']);H,W=cape.shape[:2];sm=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1));cl=lambda q:np.clip(q*px+.5,0,1)
    xx=((np.arange(W)+.5)/px+box[0]).astype(np.float32)[None]+np.zeros((H,1),np.float32);yy=(box[3]-(np.arange(H)+.5)/px).astype(np.float32)[:,None]+np.zeros((1,W),np.float32);s_=(xx-S[0])*d[0]+(yy-S[1])*d[1];t_=(xx-S[0])*e[0]+(yy-S[1])*e[1]
    f=int(np.ceil(3.8/px));k=px*f;P_=spline(np.array([[*(S+d*a+e*b),0.] for a,b in C['cap']]),160)[:,:2];m=np.zeros((H*f,W*f),np.uint8);cv2.fillPoly(m,[np.round(np.c_[(P_[:,0]-box[0])*k,(box[3]-P_[:,1])*k]*16).astype(np.int32)],1,cv2.LINE_8,4)
    A=(cv2.resize(cape[...,3],(W*f,H*f),interpolation=cv2.INTER_LINEAR)>.5).astype(np.uint8);D_=cv2.distanceTransform(A,cv2.DIST_L2,5)/k;q_=C['inset']
    if C.get('hem'): h0,h1=C['hem'];D_-=cv2.distanceTransform(1-A,cv2.DIST_L2,5)/k;q_=q_-(q_+.8)*cv2.resize(sm(h0,h1,s_).astype(np.float32),(W*f,H*f),interpolation=cv2.INTER_LINEAR)
    m&=(D_>q_).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(C['round']*k)+1,)*2));m=(cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2*k)>.5).astype(np.uint8);_,lab,st,_=cv2.connectedComponentsWithStats(m);m=(lab==1+st[1:,4].argmax()).astype(np.uint8)
    sd=cv2.resize(np.where(m>0,-cv2.distanceTransform(m,cv2.DIST_L2,5),cv2.distanceTransform(1-m,cv2.DIST_L2,5)).astype(np.float32)/k,(W,H),interpolation=cv2.INTER_AREA)
    ch=over_(cape.copy(),get(C['fold'])) if C.get('own') else cape.copy();ch[...,3]*=cl(-sd);a=(cape[...,3]>.5).astype(np.float32);bl=lambda q:cv2.GaussianBlur(q,(0,0),18*px);n=np.maximum(bl(a),1e-4);w=C.get('line',2.6)*np.where(t_<0,sm(26,44,s_),sm(-6,14,s_))*sm(-46,-34,t_);ln=cl(w+sd)*(w>.15)*(sd<.3)
    for i in range(12,16): ch[...,i]=bl(ch[...,i-4]*a)/n*(1-ln)
    u=ch.copy();u[...,3]=cl(1.9-sd);u[...,3]*=(cape[...,3] if C.get('hem') else 1);k_=cl(sd)[...,None];u[...,:3]=u[...,:3]*(1-k_)+INK*k_;u[...,4:8]=u[...,4:8]*(1-k_)+np.float32([0,0,0,.47])*k_;u[...,8:]=u[...,8:]*(1-k_)+k_
    if C.get('front'): (s0,t0),(s1,t1)=C['front'];h=cape.copy();h[...,3]*=cl(t0+(t1-t0)*(s_-s0)/(s1-s0)-t_)*cl(np.where(t_>20,s_-22,s_-4-18*sm(C['rear'],C['rear']-7,t_)))
    else: h=ch.copy();h[...,3]*=cl(4.-np.hypot(s_-20,t_))   # no strip wanted: a dot under the middle of the fold, on the fold's bone
    o={C['fold']:ch,C['under']:u,C['strip']:h}
    if C.get('cut'): s1,t1,a1,b1,l1=C['cut'];z=get(C['arm']);z[...,3]*=sm(-l1,0,((s_-s1)*a1+(t_-t1)*b1)/np.hypot(a1,b1));o[C['arm']]=z
    return {q:v.astype(np.float32) for q,v in o.items()}
def bone_of(M,prefer=('shin_f','shin_n','forearm_n','forearm_f')):
    """each object's bone: the one that holds most of it; a joint's plate goes with the lower bone"""
    b=list(M['bones']);n=len(M['G']);w=np.zeros((n,len(b)));vo=np.zeros(len(M['V']),int);vo[M['F'].ravel()]=np.repeat(M['obj'],3);np.add.at(w,vo,M['W']);w+=np.array([1e-3*w.sum(1).max() if q in prefer else 0 for q in b])*(w>0);return np.array(b)[w.argmax(1)]
def over_(o,c):
    """one more layer laid over the figure so far"""
    if o is None: return c.copy()
    a=c[...,3:4];b=o[...,3:4];n=a+b*(1-a);k=np.divide(a,np.maximum(n,1e-4));o=o*(1-k)+c*k;o[...,3:4]=n;return o
def compose(layers,chs):
    H,W=chs[0].shape[:2];o=np.zeros((H,W,12),np.float32);o[...,7]=.47
    for c in chs: a=c[...,3:4];o[...,:3]=c[...,:3]*a+o[...,:3]*(1-a);o[...,4:]=c[...,4:]*a+o[...,4:]*(1-a);o[...,3:4]=a+o[...,3:4]*(1-a)
    o[...,:3]/=np.maximum(o[...,3:4],1e-4);return o
def exact(f):
    """the engine's import of a _n map must be without loss too (compress/mode 0; the project's default for pictures is lossy)"""
    s=open(f).read() if os.path.exists(f) else '[remap]\n\nimporter="texture"\ntype="CompressedTexture2D"\n\n[params]\n\ncompress/mode=1\n'
    t=s.replace('compress/mode=1','compress/mode=0')
    if t!=s or not os.path.exists(f): open(f,'w').write(t)
# ---- the figures. A hero's module holds RIGS={figure: dict(key=the rig's name in data/rigs_li, order=[(layer name, bone) from back to front], rigbone={model bone: rig bone}, hair=weight of the line where a sleeve is parted, free={group: 0..1, how much of the shade that others throw on it at rest is left out from the start}, tidy=scraps under so many square units that a cut leaves by themselves are dropped, whole={layers drawn entire, even what now lies behind an earlier one: a limb that motions bring forward}, z={layer name: its place, where not its number in the order (motions put a limb between others by number)}, canvas=(x of the
# model's 0, y of the floor) in rig units (stored / .6), group={bone: who it goes with}, moves={group: (who still shades it when it moves, the bones whose turning counts)})}.
# soft={bone: how far (rig units) the piece of a sleeve or bare arm that lies on top at a joint thins out over the one below; 0 for the one below}: both bones of each joint, both pieces of one group (grp 9700..), each ending in a round about the joint (people.py sleeve(elbow=), whole_arm). No line, no corner and no hole at any bend.
# crook={bone: units}: with soft, the piece on top keeps its own outline from so far past the joint on. one=(bones): with feather, a neck, a face and a bare breast in one group count as one side, as an arm's pieces do: no line where one lies over the other.
# soft_at=[(piece on top, piece below, bone whose joint it is, length)]: the same where the names do not say it (a boot's leg over the foot). new=(layer names): they take places between the others' numbers (people.places). pick={layer: names}: only these things of its bone (leave: all but these).
# as_is=((piece on top, piece below), ...): such joints that 'mend' leaves alone (a knee in a dark boot: mending carried the dark up over it).
# spare={(piece on top, piece below): units}: 'mend' keeps so far away from that joint, where both pieces already have their own right tones (people.shoulder_in): it filled the shoulder with flat facets.
# solid=(layer names): drawn entire like whole, but what comes later and lies behind them is still left out (a cape under and over an arm).
# clear={layer: (units, (names of parts))}: where these, drawn before it, lie on it (a rope over a cape), it ends that far from them, not at their very edge: its outline does not run over that thing's.
# plain=(bones): no line at all along a cut inside one skin or cloth there (a neck before and behind a collar).
# seams=True: zones.py leaves out the outline along a cut inside one sleeve, leg or bare arm, as the game's files do (hair).
# loose={bone: (its parent, kind)}: what dangles (Cole, 2026-12-31) gets a bone and a layer of its own; parents come before children (a chain of pieces); kind as in tools/anim/loose.py on motion-revamp: cloth, strand, chain, weight, stiff. The kinds are kept in the rig under 'loose' for the animation.
#   The game swings a bone only if it carries "dyn" (scripts/motion_player.gd, _resolve_dynamics): each kind writes the one that fits it (DYN below). A third word gives this piece another: (parent, kind, 'strap'), one of the game's presets, or
#   numbers over its kind's: (parent, kind, dict(max=12.)). g how far gravity pulls it back to hanging as drawn (1 a free pendulum, 0 carried stiffly), z damping, max degrees either way, i how hard the body flings it, f stiffness. None: it does not swing by itself.
#   Only NEW bones here, never one the rig had before the solid figures (cape, skirt, satchel): a bone taken off this list is taken out of the rig.
# unseen=True: what other layers cover at rest is plain when a motion uncovers it: no baked shade, blood, scraps of line (see unseen() above). dict(ends=(bones)): the ends of these at their soft joints too, though they are seen. dash={bone: units}: folds that end in dashes beside a covered place lose those shorter than this, seen or not. calm=True: what is bared is lit no more than the seen part of its layer (plate, else, shone like paper). by={bone: (bones)}: what stays with it however he moves and goes on shading it (fur on the shoulders over the breast; alone it was as white as paper). ways=(bones): round a soft joint these look the way the limb about it does (an elbow's point turns its surface down, and stood as a dark wedge when the arm went up).
# unseen=dict(only=(bones)): only these bones' layers; the others stay as they were without it (a long cloak's back lost the thin top that only a bow uncovers, a bare elbow got a brown spot).
# wipe={layer: [(x from, x to, height from, height to)]}: a fold's line there thins out between the two heights (rig units, as the figure stands) and is gone below.
# line={bone: units}: with feather; its outline thins out over so much only (a wrist whose line broke into haze).
# raised={layer: (units, [(points, width, depth), ...])}: with unseen; the layer's light when its limb has moved far (the second half of _v): evened over so many units, and folds drawn into it as shade, at their place in the rest pose. Nothing of it is seen at rest.
# lifted=dict(..): a cape over a raised arm, one with the cape at rest: see lifted() above (the Elementalist, the Prismatic).
# opened={layer: [(x, y, radius), ...]}: with unseen; round these places of the rest pose the layer stands in open light in both halves of _v: for the crook of an arm, whose shade at rest stays behind as a blot when the forearm goes down a little. Look at the rest pose: nothing may be seen to change there.
# courses=True: the six courses are kept in the rig without pictures (Elementalists). Layer names stay those of the old drawing where held weapons or motions name them.
DYN=dict(cloth=dict(g=.55,z=.38,max=30.,i=.9,f=1.6),strand=dict(g=.7,z=.36,max=32.,i=.9,f=1.5),chain=dict(g=1.,z=.32,max=70.,i=.7,f=1.1),weight=dict(g=.85,z=.42,max=32.,i=.6,f=1.4),stiff=dict(g=.35,z=.5,max=9.,i=.5,f=3.))
def dyn_of(kind,own=0):
    """what a loose bone of this kind carries for the game; own: a preset's name, numbers over the kind's, or None"""
    return own if own is None or isinstance(own,str) else dict(DYN[kind],**(own or {}))
import glob as _g,re as _r
RIGS={}
for _f in sorted(_g.glob(os.path.dirname(os.path.abspath(__file__))+'/*.py')):
    if not _r.search(r'^RIGS\s*=',open(_f).read(),_r.M): continue
    try: RIGS.update(__import__(os.path.basename(_f)[:-3]).RIGS)
    except Exception as e: print('left out, does not load:',os.path.basename(_f),repr(e)[:120]) # another figure's file, half-edited by someone else, must not stop this one
G=os.path.abspath(os.path.dirname(__file__)+'/../../..')+'/'
# who goes together, and which bones, turned, take a limb's shadow away from whom (scripts/bone_rig.gd _draw blends the two)
GROUP0=dict(torso='body',pelvis='body',head='body',bedroll='body',back='body',upperarm_n='arm',forearm_n='arm',hand_n='arm',mace='arm',upperarm_f='far',forearm_f='far',hand_f='far',door='door',thigh_n='near leg',shin_n='near leg',foot_n='near leg',thigh_f='far leg',shin_f='far leg',foot_f='far leg')
MOVES0={'body':(['body'],['upperarm_n','forearm_n']),'arm':(['arm'],['upperarm_n','forearm_n']),'far leg':(['far leg','body','near leg'],['thigh_f','shin_f','door']),'door':(['door'],['door','upperarm_n'])}
def seams(M,b,px,box,ss,own=None,only=None,pair={},one=()):
    """{bone: picture of the groups (sleeves, legs, a wrist) that go on from this bone's layer into another's}: no outline is drawn along such a cut. own (the bones in the order they are drawn): only into layers of the same side (both hands may share a
    group's number) that lie under this one. The piece on top fades out over the one below, and the one below keeps its line all round: it is seen when the joint bends. only: that holds for these bones, the others as if own were not given. pair: {bone: the bones below it that it is joined to}, before all this. one: bones of one skin that count as the same side (RIGS 'one')"""
    G=M['G'][M['obj']];o={};x0,x1,y0,y1=box;W=int(round((x1-x0)*px))*ss;H=int(round((y1-y0)*px))*ss;S=px*ss;Vv=M['V'];k=DIST/(DIST-Vv[:,2]);sx=((Vv[:,0]*k-x0)*S).astype(np.float32);sy=((y1-(HCAM+(Vv[:,1]-HCAM)*k))*S).astype(np.float32);iz=(k/DIST).astype(np.float32)
    for g in np.unique(G[(G>=9700)&(G<100000)]):
        bs=np.unique(b[G==g])
        if len(bs)<2: continue
        for q in bs:
            ok=(G==g)&(b!=q)
            if q in pair: ok&=np.isin(b,[e for e in own[:own.index(q)] if e in pair[q] or (e in one and q in one)] if q in own else [])
            elif own and (only is None or q in only): ok&=np.isin(b,[e for e in own[:own.index(q)] if (e[-2:]==q[-2:] or (e in one and q in one)) and (only is None or e in only)] if q in own else [])
            if not ok.any(): continue
            F=np.ascontiguousarray(M['F'][ok]);t=np.empty((H,W),np.int32);d=np.empty((H,W),np.float32);lib.raster(len(F),P(F),P(sx),P(sy),P(iz),W,H,P(t),None,None,P(d),0);o.setdefault(q,np.zeros((H,W),np.int32))[t>=0]=g
    return o
UP_=dict(forearm='upperarm',hand='forearm',shin='thigh',foot='shin')
def joints(M,R_,b):
    """the joints of one stuff: [(piece on top, piece below, the joint and the way from it into the piece on top, in the picture; how far that thins out behind the joint; the groups that do)]. From RIGS soft={bone: length} (a limb's piece on top; 0: the one below),
    soft_at=[(top, below, the bone whose joint it is, length)], and from the model itself (M['SOFT']: strips and capes, people.py)"""
    J=dict(M['J'],**M.get('PIV',{}));o=[];g=M['G'][M['obj']];gof=lambda q:set(np.unique(g[b==q]).tolist())
    def one(top,below,e,d,ln,gs=None): k=DIST/(DIST-e[2]);d=np.asarray(d,float)[:2];o.append((top,below,np.array([e[0]*k,HCAM+(e[1]-HCAM)*k]),d/np.linalg.norm(d),float(ln),gs or sorted(gof(top)&gof(below) if below else gof(top))))
    L=[]
    for q,ln in R_.get('soft',{}).items():
        if not ln: continue
        k,sf=q[:-2],q[-2:]
        if k in UP_: L.append((q,UP_[k]+sf,q,ln))
        else: dn={v:u for u,v in UP_.items()}[k]+sf;L.append((q,dn,dn,ln))
    for top,below,at,ln in L+list(R_.get('soft_at',())):
        dn={v:u for u,v in UP_.items()}.get(top[:-2]);one(top,below,J[at],(J[dn+top[-2:]] if top==at and dn else J[top])-J[at],ln)
    for t in M.get('SOFT',()): one(*t)
    return o
def openness(M,keep,n=36,dist=110.):
    """as studio.ao, but with only the faces `keep` standing"""
    from studio import ao
    F=M['F'][keep];u,iv=np.unique(F.ravel(),return_inverse=True);m=dict(V=M['V'][u],N=M['N'][u],F=iv.reshape(-1,3).astype(np.int32),nc=None if M.get('nc') is None else M['nc'][keep]);ao(m,n,dist);o=M['ao'].copy();o[u]=np.maximum(m['ao'],o[u]);return o.astype(np.float32)
def write(M,w,px=.9,ss=3,root=G,check=None):
    """px: picture pixels a rig unit (.6 stored units: .9 is one and a half a stored unit, as the old layers)"""
    show.lib.stains(len(M['ST']),P(np.ascontiguousarray(M['ST'],np.float32)));mp=maps(M);b=bone_of(M)[M['obj']];R_=RIGS[w];ORDER_=R_['order'];OX,GY=R_.get('canvas',(270.,790.));RIGBONE=R_.get('rigbone',{});GROUP={**GROUP0,**{q:'body' for q in R_.get('loose',{})},**R_.get('group',{})};MOVES=dict(MOVES0,**R_.get('moves',{}));box=R_.get('box',(-270.,390.,-30.,790.));key=R_['key'];D=root+f'assets/art/rigs_li/{key}/';J=json.load(open(G+f'data/rigs_li/{key}.json'));old=set(os.listdir(D));new=set();L=[];C=None;Amax=0.
    LF={};enc=lambda a:np.clip(a*255+.5,0,255).astype(np.uint8)
    H=int(round((box[3]-box[2])*px))*ss;W=int(round((box[1]-box[0])*px))*ss;under=np.full((H,W),1e6,np.float32)
    SO=joints(M,R_,b);pair={q:set() for q in list(R_.get('soft',{}))+[e for t in SO for e in t[:2] if e]};[pair[t[0]].add(t[1]) for t in SO if t[1]];gr=np.array([GROUP[q] for q in b]);had=[None,None];sm=seams(M,b,px,box,ss,own=[e for _,e in ORDER_] if R_.get('feather') or SO else None,only=None if R_.get('feather') else pair or None,pair=pair,one=R_.get('one',()));ZS=R_.get('z',{})
    for q_,c_ in R_.get('crook',{}).items(): # past the joint the piece on top has its line again: in the crook at rest, and along its edge when the arm opens
        t_=next((t for t in SO if t[0]==q_),None)
        if q_ in sm and t_: (ex_,ey_),(dx_,dy_)=t_[2],t_[3];yy,xx=np.mgrid[0:sm[q_].shape[0],0:sm[q_].shape[1]].astype(np.float32);sm[q_][((xx+.5)/(px*ss)+box[0]-ex_)*dx_+(box[3]-(yy+.5)/(px*ss)-ey_)*dy_>c_]=0
    def alone(q): # the shadows of one group standing by itself: made when asked for, one at a time (they are large)
        if q not in MOVES: return None
        if had[0]!=q: had[1]=None;keep=np.isin(gr,MOVES[q][0]);had[0],had[1]=q,(maps(M,F=np.ascontiguousarray(M['F'][keep&(True if M.get('nc') is None else ~M['nc'])])),openness(M,keep))
        return had[1]
    def put(ch,name,bone,z):
        nonlocal C,Amax;C=over_(C,ch[...,:12]);Amax=np.maximum(Amax,ch[...,3]);a=ch[...,3];ys,xs=np.nonzero(a>.004);x0,x1,y0,y1=max(xs.min()-2,0),xs.max()+3,max(ys.min()-2,0),ys.max()+3;q=ch[y0:y1,x0:x1];h_,w_=q.shape[:2]
        t_=np.ascontiguousarray(q[...,6],np.float32);b_=cv2.bilateralFilter(t_,0,.09,7.*px/.9);d_=t_-b_;k_=np.clip((np.abs(d_)-.02)/.03,0,1);q[...,6]=cv2.GaussianBlur(b_,(0,0),1.2)+d_*k_*k_*(3-2*k_)   # weave and grain fainter than a tone's edge push an evenly lit cloth to and fro over it: patches like camouflage. Marks that are meant to show are stronger and stay
        im=np.dstack([q[...,2],q[...,1],q[...,0],q[...,3]]);n=np.dstack([q[...,6]*.5+.5,q[...,5]*.5+.5,q[...,4]*.5+.5,np.maximum(q[...,7],.03)]);v=np.dstack([q[...,10],q[...,9],q[...,8],np.maximum(q[...,11],.03)])   # never quite 0: a picture's colours are thrown away where its alpha is nothing
        if q.shape[2]>12: v=np.hstack([v,np.dstack([q[...,14],q[...,13],q[...,12],np.maximum(q[...,15],.03)])])   # beside it: without the limb that moves
        for e,i,Q in (('',im,101 if name in LF else 92),('_n',n,101),('_v',v,95 if name in LF else 80)): cv2.imwrite(D+name+e+'.webp',enc(i),[cv2.IMWRITE_WEBP_QUALITY,Q]);new.add(name+e+'.webp')   # 101: without loss. The tone lies in blue, which a lossy picture keeps worst, and five hard tones show every error
        exact(D+name+'_n.webp.import')
        s=RS/px;L.append(dict(name=name,bone=RIGBONE.get(bone,bone),z=ZS.get(name,z),pos=[round((x0/px+box[0]+OX)*RS,2),round((y0/px+GY-box[3])*RS,2)],size=[round(w_*s,2),round(h_*s,2)],**({'shade':MOVES[GROUP[bone]][1]} if GROUP[bone] in MOVES else {})))
    UN=R_.get('unseen');UN={} if UN is True else UN;U_=UN is not None and UN is not False;UN=dict(UN or {},on=1) if U_ else None;Z=[]
    named=np.asarray(M['name']).astype(str)[M['obj']];sel=lambda name,bone:(b==bone)&(True if R_.get('pick',{}).get(name) is None else np.isin(named,R_['pick'][name]))&~np.isin(named,R_.get('leave',{}).get(name,()))
    hid_=covered(M,b,ORDER_,sel,(W,H),tuple(R_.get('whole',()))+tuple(R_.get('solid',())),SO,px,box,ss) if UN else {}
    def by_itself(name,bone): f=sel(name,bone)|(np.isin(b,UN.get('by',{}).get(bone,())));return openness(M,f,22),maps(M,n=5,deg=16,smn=1100,F=np.ascontiguousarray(M['F'][f&(True if M.get('nc') is None else ~M['nc'])])),hid_[name]
    for z,(name,bone) in enumerate(ORDER_):
        cl=bone in R_.get('clean',());st_=np.array([[0,0,-900,0,1,0,0,0]],np.float32) if cl else np.ascontiguousarray(M['ST'],np.float32);show.lib.stains(len(st_),P(st_))   # blood on an apron does not go through to the leg under it
        so=[t[2:] for t in SO if t[0]==bone and (t[1] is None or bone in sm)];show.SEAM=0. if so or bone in R_.get('plain',()) else R_.get('hair',.38);un=under if name not in R_.get('whole',()) else None;un=np.full((H,W),1e6,np.float32) if name in R_.get('solid',()) else un;ud=un;ud=un if name in R_.get('solid',()) else np.where(cv2.dilate((sm.get(bone,np.zeros((H,W),np.int32))>0).astype(np.uint8),np.ones((3,3),np.uint8))>0,1e6,under).astype(np.float32) if so and un is not None else un   # its round end is not cut off by the piece it lies in
        if R_.get('clear',{}).get(name) and un is not None: # it keeps this far from the edge of what lies on it, so that its own line runs beside that one's and not over it
            cu,nm=R_['clear'][name];f_=np.ascontiguousarray(M['F'][np.isin(named,nm)]);k_=DIST/(DIST-M['V'][:,2]);t_=np.empty((H,W),np.int32);d_=np.empty((H,W),np.float32);S_=px*ss;lib.raster(len(f_),P(f_),P(((M['V'][:,0]*k_-box[0])*S_).astype(np.float32)),P(((box[3]-(HCAM+(M['V'][:,1]-HCAM)*k_))*S_).astype(np.float32)),P((k_/DIST).astype(np.float32)),W,H,P(t_),None,None,P(d_),0)
            on=(t_>=0)&(np.where(t_>=0,1/np.maximum(d_,1e-9),1e6)<ud+1.5);ud=np.where(cv2.dilate(on.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2*cu*S_)|1,)*2))>0,np.float32(0),ud).astype(np.float32)
        pk=R_.get('pick',{}).get(name)
        ch,_,*pl=bake(M,(b==bone)&(True if pk is None else np.isin(np.asarray(M['name']).astype(str)[M['obj']],pk))&~np.isin(np.asarray(M['name']).astype(str)[M['obj']],R_.get('leave',{}).get(name,())),px,box,mp,ss,under=ud,soft=so,whole_={g for t in SO if bone in t[:2] and t[:2] in R_.get('as_is',()) for g in t[5]},spare=[(t[2],R_['spare'][t[:2]]) for t in SO if bone in t[:2] and t[:2] in R_.get('spare',{})],alone=alone(GROUP[bone]),seam=sm.get(bone),tidy=R_.get('tidy',0.),mend=[np.array([str(q).endswith(e) for q in M['name']]) for e in (' joint',R_['mend'])] if R_.get('mend') else None,lift=R_.get('lift',{}).get(bone),floor=(lambda f:None if f is None else (np.isin(np.asarray(M['name']).astype(str),f[0]),)+tuple(f[1:]))(R_.get('floor',{}).get(bone)),feather=R_.get('feather',0.) if not so and bone in ('shin_n','shin_f','upperarm_f','forearm_n','forearm_f','hand_n','hand_f') else 0.,bare=by_itself(name,bone) if UN else None,line=R_.get('line',{}).get(bone),dash=UN.get('dash',{}).get(bone,0.) if UN else 0.,wipe=R_.get('wipe',{}).get(name,()))
        if ud is not None and ud is not under: np.minimum(under,ud if name not in R_.get('clear',{}) else np.where(ud>0,ud,np.float32(1e6)),out=under)
        fr=R_.get('free',{}).get(GROUP[bone],0.);
        if fr and ch.shape[2]>12: ch[...,8:12]=ch[...,8:12]*(1-fr)+ch[...,12:16]*fr   # legs under an apron: seen only when they have left its shade
        if not UN: put(ch,name,bone,z)
        else: # kept until all are there: only then is it known what lies under what
            p_=pl[0].copy()
            en=j2=None
            for t in SO:
                if bone not in t[:2]: continue
                yy,xx=np.mgrid[0:H//ss,0:W//ss].astype(np.float32);r_=np.hypot((xx+.5)/px+box[0]-t[2][0],box[3]-(yy+.5)/px-t[2][1]);k=lambda a,b,q:np.maximum(0 if q is None else q,np.clip((b-r_)/(b-a),0,1)).astype(np.float32);j2=k(24.,44.,j2)
                if bone in UN.get('ends',()): en=k(24.,38.,en)
                if bone in UN.get('ways',()):
                    q=(1-np.clip((26.-r_)/8.,0,1))*(ch[...,3]>.6);bl=lambda m:cv2.GaussianBlur(m.astype(np.float32),(0,0),9.*px);d_=np.maximum(bl(q),1e-4);e_=np.clip((30.-r_)/13.,0,1)
                    for i in (4,5): m_=bl(ch[...,i]*q)/d_;ch[...,i]=ch[...,i]*(1-e_)+m_*e_;p_[...,i]=p_[...,i]*(1-e_)+m_*e_
            ys,xs=np.nonzero(np.maximum(ch[...,3],p_[...,3])>.002);y0,y1,x0,x1=max(ys.min()-3,0),ys.max()+4,max(xs.min()-3,0),xs.max()+4;Z.append((name,ZS.get(name,z),(y0,x0),ch[y0:y1,x0:x1].astype(np.float16),p_[y0:y1,x0:x1].astype(np.float16),None if en is None else en[y0:y1,x0:x1].copy(),None if j2 is None else j2[y0:y1,x0:x1].copy()));ch=pl=p_=en=j2=None
    if UN:
        R=unseen(Z,ZS,px,UN.get('calm',False))
        if UN.get('only'): BO=dict(ORDER_);R.update({t[0]:t[3].astype(np.float32) for t in Z if BO[t[0]] not in UN['only']})
        for name,(sg,fo_) in R_.get('raised',{}).items(): # the light on a sleeve once the arm has gone far from where it lay: without the blots of folds that are not there any more, and with the few that a raised arm draws
            q=R[name];(y0,x0)=next(t[2] for t in Z if t[0]==name);a_=(q[...,3]>.5).astype(np.float32);bl=lambda m:cv2.GaussianBlur(m,(0,0),sg*px);d_=np.maximum(bl(a_),1e-4);yy,xx=np.mgrid[0:q.shape[0],0:q.shape[1]].astype(np.float32);xx=(xx+x0+.5)/px+box[0];yy=box[3]-(yy+y0+.5)/px;m_=np.ones_like(d_)
            from solid import spline
            for pts,wd,dp in fo_: P_=spline(np.array([(*p,0.) for p in pts],float),60);t_=np.linspace(0,1,60);D_=np.min([np.hypot(xx-p[0],yy-p[1])/(wd*(.25+.75*np.sin(np.pi*min(t*1.15,1.)))) for p,t in zip(P_,t_)],0);m_*=1-dp*np.clip(1.6-D_*1.1,0,1)
            for i in range(12,16): q[...,i]=np.where(a_>0,bl(q[...,i]*a_)/d_*m_,q[...,i])
        for name,sp_ in R_.get('opened',{}).items(): # a blot of shade that lay under a limb at rest, where that limb uncovers it
            q=R[name];(y0,x0)=next(t[2] for t in Z if t[0]==name);yy,xx=np.mgrid[0:q.shape[0],0:q.shape[1]].astype(np.float32);xx=(xx+x0+.5)/px+box[0];yy=box[3]-(yy+y0+.5)/px
            for ex,ey,r_ in sp_: w_=np.clip((1.35*r_-np.hypot(xx-ex,yy-ey))/(.35*r_),0,1)[...,None]*.93;q[...,8:]=np.maximum(q[...,8:],w_)
        def whole_of(name): (y0,x0),q=next((t[2],R[name]) for t in Z if t[0]==name);ch=np.zeros((H//ss,W//ss,q.shape[2]),np.float32);ch[...,7]=.47;ch[y0:y0+q.shape[0],x0:x0+q.shape[1]]=q;return ch
        SH={};LF.update(lifted(R_['lifted'],whole_of,M['J'],px,box) if R_.get('lifted') else {})   # these are written without loss: a copy must be the very same as what it lies on
        if LF: nm_=R_['lifted'];i_=[n for n,_ in ORDER_].index(nm_['fold']);ORDER_=list(ORDER_[:i_])+[(nm_['strip'],nm_['bone'])]+list(ORDER_[i_:]);SH={nm_[q]:['upperarm_n'] for q in ('fold','under','strip')}
        for z,(name,bone) in enumerate(ORDER_):
            put(LF[name] if name in LF else whole_of(name),name,bone,z)
            if name in SH: L[-1]['shade']=SH[name]
    if R_.get('loose'): # what dangles: a bone of its own, set where the thing hangs (M['J'] or M['PIV'] has the place)
        for q in J.get('loose',{}): J['bones'].pop(q,None)
        for q,(par,kind,*own) in R_['loose'].items(): p_={**M['J'],**M.get('PIV',{})}[q];dy=dyn_of(kind,*own);J['bones'][q]=dict(pivot=[round((OX+p_[0])*RS,2),round((GY-p_[1])*RS,2)],parent=par,**({} if dy is None else dict(dyn=dy)))
        J['loose']={q:v[1] for q,v in R_['loose'].items()}
    for l in L: assert l['bone'] in J['bones'],l
    J.update(layers=L,solid=True,relit=True,px=round(px/RS,3));ys,xs=np.nonzero(Amax>.02);J['ink']=[round((xs.min()/px+box[0]+OX)*RS,2),round((ys.min()/px+GY-box[3])*RS,2),round((xs.max()/px+box[0]+OX)*RS,2),round((ys.max()/px+GY-box[3])*RS,2)]
    if R_.get('courses'): J['variants']={q:{} for q in ('fire','frost','lightning','toxin','water','void')}   # the Elementalists: the course stays known to the game (the light from his hand, scripts/ui_unit.gd _held_light), but no layer of the figure changes with it: what burns in his hand is drawn and moved elsewhere
    pv=lambda p:[round((OX+p[0])*RS,2),round((GY-p[1])*RS,2)]
    for q,p in M['J'].items():
        if q in J['bones']: J['bones'][q]['pivot']=pv(p)
    for q,p in M.get('PIV',{}).items(): J['bones'][q]['pivot']=pv(p)
    for f in old-new:
        if f.split('.')[0]!='full' and f.removesuffix('.import') not in new: os.remove(D+f)
    c=C;json.dump(J,open(root+f'data/rigs_li/{key}.json','w'),indent=0);return c,box
if __name__=='__main__':
    import fcntl;lk=open('/tmp/rig_out.lock','w');fcntl.flock(lk,fcntl.LOCK_EX)   # one at a time: each needs two or three GB
    O=os.environ['OUT']+'/';w=sys.argv[1];M=pickle.load(open(O+w+'.pkl','rb'));c,box=write(M,w,float(sys.argv[2]) if len(sys.argv)>2 else .9);np.save(O+w+'_layers.npy',c)
