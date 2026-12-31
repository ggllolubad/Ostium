# pose.py <fig> <out.png> <motion numbers..|all> : the figure's solids put into the poses of the motions sheet, straight from the pkl (no export). S=scale
import sys,os,json,pickle,numpy as np,cv2
sys.path.insert(0,'/home/claude/ostium/art/party/solid')
from studio import shoot
import duelist as d
D='/tmp/claude-0/s/675732575513/scratchpad/duelist/w/'
fig,out=sys.argv[1:3];A=json.load(open(D+'ang_'+d.RIGS[fig]['key']+'.json'));ks=range(1,17) if sys.argv[3]=='all' else [int(q) for q in sys.argv[3:]]
R=d.RIGS[fig];M=pickle.load(open(D+fig+'.pkl','rb'));bn=list(M['bones']);b=M['W'].argmax(1)
import rig_out;fb=rig_out.bone_of(M)[M['obj']];px=float(os.environ.get('S','1.2'));box=(-300.,460.,-60.,800.);L={}
z=R.get('z',{});od=sorted(enumerate(R['order']),key=lambda q:z.get(q[1][0],q[0]))
for _,(n,bo) in od:
    if bo in L: continue
    k=fb==bo
    if not k.any(): continue
    m=dict(M);
    for q in ('F','obj','mat'): m[q]=np.ascontiguousarray(M[q][k])
    L[bo]=(np.clip(shoot(m,px,2 if px<2 else 1,box,smn=1200),0,1)*255+.5).astype(np.uint8)
r=[]
for i in ks:
    a=A[i-1];c=np.full((int(860*px),int(760*px),3),(.478,.494,.50),np.float32)
    for _,(n,bo) in od:
        if bo not in L or bo in ('mantle',) and n.startswith('14'): continue
        t=a['x'][R.get('rigbone',{}).get(bo,bo)];T=np.array([[t[0],t[2],t[4]],[t[1],t[3],t[5]],[0,0,1]]);K=np.array([[.6/px,0,(270-300)*.6],[0,.6/px,(790-800)*.6],[0,0,1]]);W=np.linalg.inv(K)@T@K
        q=cv2.warpAffine(L[bo].astype(np.float32)/255,W[:2].astype(np.float32),(c.shape[1],c.shape[0]),flags=cv2.INTER_LINEAR);c=q[...,:3][...,::-1]+c*(1-q[...,3:])
    m=np.abs(c-c[0,0]).max(2)>.04;ys,xs=np.nonzero(m);x0=max(int(np.median(xs)-190*px),0);y0=max(ys.min()-5,0);e=c[y0:y0+int(660*px),x0:x0+int(400*px)];p=np.full((int(660*px),int(400*px),3),.48,np.float32);p[:e.shape[0],:e.shape[1]]=e;p=(np.clip(p,0,1)*255).astype(np.uint8);cv2.putText(p,str(i),(8,34),0,1,(0,0,200),2);r.append(p)
n=int(os.environ.get('C','4'));
while len(r)%n: r.append(r[0]*0)
cv2.imwrite(D+out,np.vstack([np.hstack(r[i:i+n]) for i in range(0,len(r),n)]))
