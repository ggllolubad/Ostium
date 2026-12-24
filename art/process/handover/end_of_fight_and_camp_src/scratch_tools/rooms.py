import sys,cv2,numpy as np
o,*R=sys.argv[1:]; T=[]
for r in R:
    a=None
    for l in ('far','mid','low','fore'):
        p=f'/home/claude/ostium/assets/art/rooms/{r}_{l}.webp'; q=cv2.imread(p,-1)
        if q is None: continue
        if a is None: a=q[...,:3].copy(); continue
        if l=='low' or q.shape[:2]!=a.shape[:2]: continue
        k=q[...,3:]/255.; a=(q[...,:3]*k+a*(1-k)).astype(np.uint8)
    a=cv2.resize(a,(1150,round(1150*a.shape[0]/a.shape[1])),interpolation=cv2.INTER_AREA); a=a[:380]; a=cv2.copyMakeBorder(a,0,380-a.shape[0],0,0,0); cv2.putText(a,r,(8,24),0,.8,(255,255,255),2); T.append(a)
if len(T)%2: T.append(np.zeros_like(T[0]))
cv2.imwrite(o,np.vstack([np.hstack(T[i:i+2]) for i in range(0,len(T),2)]),[1,88])
