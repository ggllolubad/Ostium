"""once, 2026-12-24: the pictures of things tipped back that were drawn before shoot.lay let them down onto the table: only their place on the table (o) moves, by what lay now does. Run a second time it would move them again: a mark in the scratch folder stops that."""
import sys,json,os; sys.argv=['x']; R='/home/claude/ostium'; sys.path.insert(0,R+'/tools/art/items3d')
import numpy as np, shoot, kit, callings, table_cam as tc
MARK='/home/claude/team/tmp/items/settled'; 
NEW=set("w_hedge_bill w_long_bill w_gate_hook w_worm_eaten_arbalest w_horn_bow w_witch_finders_bow w_tin_ewer w_chrism_jar w_empty_monstrance".split())
def dy(J,id,pl):
    ck=pl.get('cam','camera'); cam=tc.Cam(**J[ck]); y=pl.get('y',.808); c=tc.Cam(**J['camera']).at(*pl['of'],y) if 'of' in pl else cam.at(*pl['at'],y)
    fit=max((k for k in pl.get('k',{}) if id.startswith(k)),key=len,default=None); wide=pl.get('m',1)*(pl['k'][fit] if fit else 1)
    M,b=shoot.parts(id); V=np.concatenate([p[0].V for i,p in enumerate(b.parts) if i not in b.nofit]); a=np.radians(-M['turn']); Q=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
    if pl.get('tilt'): q=np.radians(pl['tilt']); Q=np.array([[1,0,0],[0,np.cos(q),-np.sin(q)],[0,np.sin(q),np.cos(q)]])@Q
    W=V@Q.T; lo,hi=W.min(0),W.max(0); s=wide*M['size']/max(hi[0]-lo[0],(hi[2]-lo[2])*1.06,(hi[1]-lo[1])*1.32); mz=(lo[2]+hi[2])/2; ft=W[(W[:,1]-lo[1])*s<.0065][:,2]; le=np.radians(M['lean']); z=(mz-ft.min())*s; sink=max(0.,z)*np.sin(le)
    p=np.array([c[0],y+z*np.sin(le),c[2]-z*np.cos(le)]); A=cam.stage(np.array([p,p-(0,sink,0)])); return float(A[1,1]-A[0,1])
lean=lambda i: i in kit.MODELS and kit.MODELS[i]['lean'] and i not in NEW
n=0; out=[]
for t in ('smithy',):
    f,d=(R+'/data/merchant_table.json',R+'/assets/art/merchant/items') if t=='merchant' else (f'{R}/assets/art/hub/tables/{t}/table.json',f'{R}/assets/art/hub/tables/{t}/items'); J=json.load(open(f))
    for name,pl in J['places'].items():
        g=f'{d}/{name}.json'
        if name!='mid_gear': continue
        M=json.load(open(g)); L=[i for i in M if lean(i)]
        if not L: continue
        for i in L: v=dy(J,i,pl); M[i]['o'][1]=round(M[i]['o'][1]+v,2); n+=1; out.append((t,name,i,round(v,1)))
        json.dump(M,open(g,'w'),separators=(',',':'))
print(out)
