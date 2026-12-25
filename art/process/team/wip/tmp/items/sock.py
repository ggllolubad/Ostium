import sys; sys.argv=['x']; sys.path.insert(0,'/home/claude/ostium/tools/art/items3d')
import numpy as np, shoot, kit, table_cam as tc
J=dict(camera=dict(cx=0.0,cz=0.0,E=1.4256,HZ=500,FL=1400,th=0.0,ph=1.10),top=0.0,light=dict(lamps=[[[-1.1,1.5,1.5],'#ffffff',2.6,.16,.16],[[1.4,1.6,-.6],'#dfe6f2',.6,.5,.16]],amb=[.22,.23,.26],expo=1.,vig=0.,focus=[0,.05]))
r=.0122
P={'w_long_bill':[(-.012,.0155+r*1.3,0)],'w_gate_hook':[(-.096,.047,0),(-.034,.047,0)],'w_horn_bow':[(-.066,.042,0)],'w_witch_finders_bow':[(-.142,.039,0),(-.066,.042,0)],
 'w_chrism_jar':[(np.sin(.80)*.066,.066,-np.cos(.80)*.066)],'w_empty_monstrance':[(-.034,.016,-.036),(.034,.016,-.036)]}
cam=tc.Cam(**J['camera'])
for id,L in P.items():
    b=shoot.parts(id)[1]; c=cam.at(800,640,0.); S=shoot.scene(J)
    W=shoot.lay(S,id,c,0.,.27)
    q=cam.stage(W); a,z=q.min(0),q.max(0)
    # the same transform for the points: add them as a tiny extra part
    n=len(b.parts); m=b.parts[0][0].copy(); k=len(L); m.V=np.array(L,float); m.F=np.array([[0,0,0]]); m.T=m.V.copy(); m.P=np.zeros(k,int)
    b.parts.append((m,'plain','#000000',None,(0,0,0),{})); b.nofit.append(n)
    W2=shoot.lay(shoot.scene(J),id,c,0.,.27) if False else None
    # by hand
    M=kit.MODELS[id]; V=np.concatenate([p[0].V for i,p in enumerate(b.parts) if i not in b.nofit]); t=np.radians(-M['turn']); R=np.array([[np.cos(t),0,np.sin(t)],[0,1,0],[-np.sin(t),0,np.cos(t)]])
    w=V@R.T; lo,hi=w.min(0),w.max(0); s=.27*M['size']/max(hi[0]-lo[0],(hi[2]-lo[2])*1.06,(hi[1]-lo[1])*1.32); mid=np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]); le=np.radians(M['lean']); Q=np.array([[1,0,0],[0,np.cos(le),-np.sin(le)],[0,np.sin(le),np.cos(le)]])
    X=cam.stage(((np.array(L)@R.T-mid)*s)@Q.T+(c[0],.0006,c[2]))
    print(id,[[round(float(v),3) for v in (x-a)/(z-a)] for x in X], 'turn',M['turn'])
