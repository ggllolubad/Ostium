# what the near arm hides, drawn without it: OUT=<dir> python3 noarm.py <out.png> <figure>,x0,x1,y0,y1 ...  Look before you hand over: every motion that raises the arm shows it
import pickle,sys,cv2,numpy as np,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from studio import shoot
O=os.environ.get('OUT','/tmp')+'/';out=[]
for spec in sys.argv[2:]:
    w,x0,x1,y0,y1=spec.split(',');M=pickle.load(open(O+w+'.pkl','rb'));bn=list(M['bones']);b=M['W'].argmax(1);arm=[bn.index(q) for q in ('upperarm_n','forearm_n','hand_n','mace','rapier','hilt') if q in bn];keep=~np.isin(b[M['F'][:,0]],arm);
    for k in ('F','obj','mat'): M[k]=np.ascontiguousarray(M[k][keep])
    bx=tuple(map(float,(x0,x1,y0,y1)));px=900/(bx[3]-bx[2]);im=shoot(M,px,2,bx,smn=2500);bg=np.array([128,126,122])/255;out.append((np.clip(im[...,:3]+bg*(1-im[...,3:]),0,1)[...,::-1]*255).astype(np.uint8)[:898])
cv2.imwrite(O+sys.argv[1],np.hstack(out))
