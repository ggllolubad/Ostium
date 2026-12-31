"""The poses of a motions sheet for a model whose joints have been moved but not exported yet: the game's angles about the new pivots.
OUT=<dir with <figure>.pkl and ang_<rig key>.json> python3 repose.py <figure> <dir to write ang_<rig key>.json into>     then zones.py there. Checks itself: with the old pivots it must give the old numbers."""
import sys,os,json,pickle,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import rig_out
def solve(B,a):
    c={}
    def go(b):
        if b in c: return c[b]
        P=np.eye(3) if B[b]['parent'] is None else go(B[b]['parent']);t=np.radians(a['angles'].get(b,0.));p=np.array(B[b]['pivot']);s=np.array(a['shifts'].get(b,(0,0)))
        T=lambda v:np.array([[1,0,v[0]],[0,1,v[1]],[0,0,1.]]);R=np.array([[np.cos(t),-np.sin(t),0],[np.sin(t),np.cos(t),0],[0,0,1]]);c[b]=P@T(p+s)@R@T(-p);return c[b]
    return {b:[float(q) for q in go(b)[:2].T.ravel()] for b in B}
def held(B,a,grips):
    """the second hand on a two-handed haft is led there by the game (motion_player.gd _hold_grips, motion.gd solve_two_bone): the same here, about the new joints"""
    for g in grips:
        s=g['side'];up,lo,hd=('upperarm_'+s,'forearm_'+s,'hand_'+s);x=solve(B,a);ap=lambda b,p:np.array([[x[b][0],x[b][2]],[x[b][1],x[b][3]]])@p+np.array(x[b][4:]);wa=lambda b:np.arctan2(x[b][1],x[b][0]);cr=lambda u,v:u[0]*v[1]-u[1]*v[0];an=lambda u,v:np.arctan2(cr(u,v),u@v)
        h0,k0,a0=(np.array(B[b]['pivot'],float) for b in (up,lo,hd));to=ap(g['prop'],np.array(g.get('at',a0),float));par=B[up]['parent'];h=ap(par,h0);l1,l2=np.linalg.norm(k0-h0),np.linalg.norm(a0-k0);d=np.clip(np.linalg.norm(to-h),abs(l1-l2)+.01,l1+l2-.01);u=(to-h)/np.linalg.norm(to-h)
        q=-np.sign(cr(k0-h0,a0-k0))*np.arccos(np.clip((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));mid=h+np.array([u[0]*np.cos(q)-u[1]*np.sin(q),u[0]*np.sin(q)+u[1]*np.cos(q)])*l1;tip=h+u*d;r0=wa(par);r1=an(k0-h0,mid-h)-r0;r2=an(a0-k0,tip-mid)-(r0+r1);a['angles'].update({up:np.degrees(r1),lo:np.degrees(r2),hd:np.degrees(wa(g['prop'])-(r0+r1+r2))})
        a['far']=round(float(np.linalg.norm(to-tip)),1)
    return a
if __name__=='__main__':
    fig,to=sys.argv[1:3];O=os.environ['OUT']+'/';R=rig_out.RIGS[fig];key=R['key'];A=json.load(open(O+f'ang_{key}.json'));J=json.load(open(rig_out.G+f'data/rigs_li/{key}.json'));B=J['bones'];M=pickle.load(open(to+'/'+fig+'.pkl','rb'));OX,GY=R.get('canvas',(270.,790.));sc=J['scale']
    import copy;mf=rig_out.G+f'data/motions/hero_{key}.json';grips=json.load(open(mf)).get('grips',[]) if os.path.exists(mf) else []
    print('check, old pivots: off by at most',round(max(abs(x-y) for a in A for b,v in solve(B,held(B,copy.deepcopy(a),grips)).items() for x,y in zip(v,a['x'][b])),4))
    for q,p in list(M['J'].items())+list(M.get('PIV',{}).items()):
        if q in B: B[q]['pivot']=[(OX+p[0])*sc,(GY-p[1])*sc]
    for i,a in enumerate(A):
        a['x']=solve(B,held(B,a,grips))
        if a.pop('far',0)>2: print('motion',i+1,a['name'],': the second hand does not reach the haft')
    json.dump(A,open(to+f'/ang_{key}.json','w'))
