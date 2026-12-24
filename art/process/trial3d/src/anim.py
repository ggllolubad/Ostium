"""How he moves: bones turned like the 2D rig's, feet and belt hand held by reach, chains and cloak under their own weight."""
import numpy as np
from solid import nrm,V
from show import turn
def rot(ax,deg):
    ax=nrm(ax);a=np.radians(deg);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def at(R,p,t=(0,0,0)): M=np.eye(4);M[:3,:3]=R;M[:3,3]=np.asarray(p)-R@np.asarray(p)+np.asarray(t);return M
def between(a,b):
    a,b=nrm(a),nrm(b);c=np.cross(a,b);s=np.linalg.norm(c);d=a@b
    return np.eye(3) if s<1e-7 else rot(c/s,np.degrees(np.arctan2(s,d)))
ap=lambda M,p:M[:3,:3]@np.asarray(p)+M[:3,3]
Z,Y,X=V(0,0,1),V(0,1,0),V(1,0,0)
def reach(R0,h,k,a,H,A,pole):
    """two bones h-k-a at rest, now from H to A: world matrices of both. pole: which way the joint points"""
    l1,l2=np.linalg.norm(k-h),np.linalg.norm(a-k);d=A-H;L=min(np.linalg.norm(d),(l1+l2)*.9995);u=nrm(d);x=(l1*l1-l2*l2+L*L)/(2*L);y=np.sqrt(max(l1*l1-x*x,0));p=nrm(pole-(pole@u)*u);K=H+u*x+p*y
    R1=between(R0@(k-h),K-H)@R0;R2=between(R0@(a-k),A-K)@R0;M1=np.eye(4);M1[:3,:3]=R1;M1[:3,3]=H-R1@h;M2=np.eye(4);M2[:3,:3]=R2;M2[:3,3]=K-R2@k;return M1,M2
import numba
@numba.njit(cache=True)
def hold(N,w,L):
    """links keep their length; last pass from the hand outward, so a chain never stretches"""
    for it in range(31):
        for e in range(len(N)-1):
            d=N[e+1]-N[e];l=np.sqrt((d*d).sum())
            if it==30: N[e+1]=N[e]+d*(L[e]/l)
            else: d=d*((l-L[e])/l/max(w[e]+w[e+1],1e-9));N[e]+=d*w[e];N[e+1]-=d*w[e+1]
KEYS=['pelx','pely','lean','twist','torso','head','headtw','ua','uaY','fa','wr']
def curve(keys,t):
    """keys: [(t, dict, ease)] eased between"""
    out={}
    for n in KEYS:
        ks=[(k[0],k[1].get(n,0.),k[2]) for k in keys]
        if t<=ks[0][0]: out[n]=ks[0][1];continue
        for (a,va,_),(b,vb,e) in zip(ks[:-1],ks[1:]):
            if t<=b: q=(t-a)/(b-a);q={'io':q*q*(3-2*q),'out':1-(1-q)**2.4,'in':q**2.2,'lin':q}[e];out[n]=va+(vb-va)*q;break
        else: out[n]=ks[-1][1]
    return out
REST={}
STRIKE=[(0,REST,'io'),(.42,dict(pelx=9,pely=-3,lean=-2.5,twist=-15,torso=-5,head=2,headtw=11,ua=-20,uaY=-8,fa=-30,wr=-26),'io'),(.56,dict(pelx=10,pely=-3,lean=-3,twist=-17,torso=-6,head=2,headtw=12,ua=-24,uaY=-9,fa=-36,wr=-34),'io'),(.70,dict(pelx=-22,pely=-13,lean=5,twist=17,torso=13,head=-6,headtw=-12,ua=8,uaY=14,fa=44,wr=-38),'in'),(.86,dict(pelx=-26,pely=-16,lean=6,twist=21,torso=16,head=-8,headtw=-14,ua=22,uaY=18,fa=52,wr=-26),'out'),(1.12,dict(pelx=-23,pely=-13,lean=5,twist=18,torso=13,head=-7,headtw=-12,ua=18,uaY=15,fa=46,wr=-26),'io'),(1.75,REST,'io')]
class Man:
    def __init__(s,M):
        s.J=J=M['J'];s.M=M;s.ch=[]
        from thane_const import LINKS,SPREAD
        for i,(n,r) in enumerate(LINKS):
            d=nrm(SPREAD[i]);top=J[f'c{i}_0'];P=np.array([top+d*9.4*k for k in range(n+1)]+[J[f'ball{i}']+d*(r+9)]);s.ch.append(dict(P=P.copy(),Q=P.copy(),L=np.linalg.norm(np.diff(P,axis=0),axis=1),d=d,n=n,g=SPREAD[i]*V(1,0,1)))
        s.cape=np.zeros((3,2));s.capv=np.zeros((3,2));s.key=np.zeros(2);s.keyv=np.zeros(2);s.last=None
    def body(s,k,yaw,br):
        J=s.J;T={};root=turn(yaw);T['root']=root
        pel=root@at(rot(Z,k['lean']*.35)@rot(Y,k['twist']*.25),J['pelvis'],(k['pelx'],k['pely'],0));T['pelvis']=T['skirt']=pel
        T['torso']=pel@at(rot(Y,k['twist']*.75)@rot(Z,k['torso']+k['lean']*.65-br*.55),J['torso'],(0,br*1.1,0))
        T['head']=T['torso']@at(rot(Y,k['headtw'])@rot(Z,k['head']-k['torso']*.35+br*.5),J['head'])
        T['upperarm_f']=T['torso']@at(rot(Y,k['uaY'])@rot(Z,k['ua']-br*.9),J['upperarm_f']);T['forearm_f']=T['upperarm_f']@at(rot(Z,k['fa']-br*.7),J['forearm_f']);T['hand_f']=T['flail']=T['forearm_f']@at(rot(Z,k['wr']+br*1.1),J['hand_f'])
        # feet stay; the knees give
        for q in 'nf':
            h,kn,a=J['thigh_'+q],J['shin_'+q],J['foot_'+q];pole=root[:3,:3]@nrm((kn-h)-((kn-h)@nrm(a-h))*nrm(a-h)+V(-.6,0,.25 if q=='n' else .1));T['thigh_'+q],T['shin_'+q]=reach(root[:3,:3],h,kn,a,ap(pel,h),ap(root,a),pole);T['foot_'+q]=root
        # his left fist stays on the belt
        S,E,W=J['upperarm_n'],J['forearm_n'],J['hand_n'];pole=T['torso'][:3,:3]@nrm((E-S)-((E-S)@nrm(W-S))*nrm(W-S));T['upperarm_n'],T['forearm_n']=reach(T['torso'][:3,:3],S,E,W,ap(T['torso'],S),ap(pel,W),pole);T['hand_n']=pel;return T
    def step(s,T,dt):
        J=s.J;root=T['root'];Ry=root[:3,:3]
        a1=[ap(T['flail'],J[f'c{i}_0']) for i in range(3)]
        if s.last is None: s.last=a1;[c.update(P=(c['P']-c['P'][0])@Ry.T+a1[i]) or c.update(Q=c['P'].copy()) for i,c in enumerate(s.ch)];s.tl=ap(T['torso'],V(0,500,0))
        n=14;h=dt/n
        for q in range(1,n+1):
            for i,c in enumerate(s.ch):
                P,Q=c['P'],c['Q'];v=(P-Q)*(1-getattr(s,"damp",3.4)*h);g=V(0,-3300,0)+Ry@(c['g']*3300*.92);N=P+v+g*h*h;c['Q']=P;N[0]=s.last[i]+(a1[i]-s.last[i])*q/n;w=np.r_[0,np.ones(len(P)-2),.4]
                hold(N,w,c['L'])
                r=[20,21,27][i];N[-1,1]=max(N[-1,1],r+4);c['P']=N
            B=[c['P'] for c in s.ch]
            for a,b,dmin in ((0,1,44),(0,2,50),(1,2,51)):
                d=B[b][-1]-B[a][-1];l=np.linalg.norm(d)
                if l<dmin: B[a][-1]-=d/l*(dmin-l)*.5;B[b][-1]+=d/l*(dmin-l)*.5
        s.last=a1
        for i,c in enumerate(s.ch):
            P=c['P']
            for k in range(c['n']): 
                b=J[f'c{i}_{k}'];R=between(Ry@c['d'],P[k+1]-P[k])@Ry;M=np.eye(4);M[:3,:3]=R;M[:3,3]=P[k]-R@b;T[f'c{i}_{k}']=M
            b=J[f'ball{i}'];R=between(Ry@c['d'],P[-1]-P[-2])@Ry;M=np.eye(4);M[:3,:3]=R;M[:3,3]=P[-2]-R@b;T[f'ball{i}']=M
        # cloak and keys: stiff with frost, they lag and settle
        t0=ap(T['torso'],V(0,500,0));vel=np.clip((t0-s.tl)/dt,-500,500)@Ry;s.tl=t0;Rt=Ry.T@T['torso'][:3,:3];lean=np.degrees(np.arctan2(Rt[1,0],Rt[1,1]));side=np.degrees(np.arctan2(-Rt[1,2],Rt[1,1]))
        for j in range(3):
            tg=np.array([-(lean if j==0 else 0)-vel[0]*(.010+.006*j),-(side if j==0 else 0)+vel[2]*.02]);s.capv[j]+=((tg-s.cape[j])*[90,60,42][j]-s.capv[j]*[11,8,6][j])*dt;s.cape[j]+=s.capv[j]*dt
        M=T['torso'];cum=lean   # it cannot swing through his legs
        for j in range(3):
            lo=-1.5-cum;
            if s.cape[j,0]<lo: s.cape[j,0]=lo;s.capv[j,0]=max(0,s.capv[j,0])
            cum+=s.cape[j,0];M=M@at(rot(Z,s.cape[j,0])@rot(X,s.cape[j,1]),J[f'cape{j+1}']);T[f'cape{j+1}']=M
        tg=np.array([-vel[0]*.06,vel[2]*.05]);s.keyv+=((tg-s.key)*70-s.keyv*3.2)*dt;s.key+=s.keyv*dt
        for j in range(4): T[f'key{j}']=T['pelvis']@at(rot(Z,np.clip(s.key[0]*(1+.15*j),-35,35))@rot(X,np.clip(s.key[1],-20,8)),J[f'key{j}'])
        return T
def script(t):
    """seconds -> pose, yaw, breath"""
    br=np.sin(2*np.pi*t/2.4-.6);k=curve(STRIKE,t-2.1) if 2.1<=t<=3.95 else {n:0. for n in KEYS};q=np.clip((t-4.1)/3.1,0,1);yaw=62*(.5-.5*np.cos(2*np.pi*q));am=1-.8*(2.2<t<3.4)
    k=dict(k);k['wr']+=2.2*np.sin(2*np.pi*t/2.4+.7);k['pelx']+=1.2*np.sin(2*np.pi*t/4.8);k['headtw']+=4*np.sin(2*np.pi*t/4.8);return k,yaw,br*am
