import cv2,sys,numpy as np
# grid.py film out cols x0 y0 x1 y1 scale f1 f2 ...
c=cv2.VideoCapture(sys.argv[1]); cols=int(sys.argv[3]); x0,y0,x1,y1=map(int,sys.argv[4:8]); s=float(sys.argv[8]); F=[int(f) for f in sys.argv[9:]]; im={}
n=0
while n<=max(F):
    ok,f=c.read()
    if not ok: break
    if n in F: im[n]=cv2.resize(f[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    n+=1
L=[im[f] for f in F if f in im]
for f,q in zip(F,L): cv2.putText(q,str(f),(4,16),0,.5,(255,255,255),1)
while len(L)%cols: L.append(np.zeros_like(L[0]))
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(L[i:i+cols]) for i in range(0,len(L),cols)]))
