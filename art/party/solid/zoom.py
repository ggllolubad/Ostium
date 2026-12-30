import pickle,sys,cv2,numpy as np
from bulwark import shoot
import os;O=os.environ.get('OUT','/tmp')+'/' ;out=[]
for spec in sys.argv[2:]:
    w,x0,x1,y0,y1=spec.split(',');M=pickle.load(open(O+w+'.pkl','rb'));b=tuple(map(float,(x0,x1,y0,y1)));px=760/(b[3]-b[2]);im=shoot(M,px,2,b,smn=4000);bg=np.array([128,126,122])/255;out.append((np.clip(im[...,:3]+bg*(1-im[...,3:]),0,1)[...,::-1]*255).astype(np.uint8)[:758])
cv2.imwrite(O+sys.argv[1],np.hstack(out))
