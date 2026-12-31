"""how far the near arm is sunk into the body: OUT=<dir of the pkl> python3 armcheck.py <figure>..."""
import os,pickle,sys,numpy as np
sys.path.insert(0,'.')
S=os.environ.get('OUT','/tmp')+'/'
for f in sys.argv[1:]:
    d=''
    M=pickle.load(open(S+d+f+'.pkl','rb'));bn=list(M['bones'] if 'bones' in M else M.get('bn'));V=M['V'];b=M['W'].argmax(1)
    vo=np.zeros(len(V),int);vo[M['F'].ravel()]=np.repeat(M['obj'],3)
    J=M['J'];r=[]
    body=np.isin(b,[bn.index(x) for x in ('torso','pelvis') if x in bn])
    # front surface (toward the eye) of the body on a grid of 4 units
    g={}
    P=V[body];k=np.round(P[:,:2]/5).astype(int)
    zmax=np.full((300,300),-1e9);np.maximum.at(zmax,(k[:,0]+100,k[:,1]+20),P[:,2])
    for a in ('upperarm_n','forearm_n','hand_n'):
        A=V[b==bn.index(a)];q=np.round(A[:,:2]/5).astype(int);z=zmax[q[:,0]+100,q[:,1]+20];ok=z>-1e8;mid=np.median(A[:,2]);
        r.append(f"{a}: middle z {mid:.0f}, body front there {np.median(z[ok]) if ok.any() else 0:.0f}, {100*np.mean(A[ok,2]<z[ok]):.0f}% behind it")
    print(f,'|',' | '.join(r))
