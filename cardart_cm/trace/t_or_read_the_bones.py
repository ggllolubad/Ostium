# the old bones (or_read_the_bones): the whole silhouette's lower chain (where they lie on the cloth), the skull's
# outline, and each long bone's two ends (for the way they point)
import json, numpy as np, cv2, trace as T
id='or_read_the_bones'; im=T.load(id); a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=sorted(cs,key=cv2.contourArea,reverse=True)
parts=[[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,2.0,True)] for c in cs if cv2.contourArea(c)>3000]
print(len(parts),[ (min(q[0] for q in p),min(q[1] for q in p),max(q[0] for q in p),max(q[1] for q in p)) for p in parts])
# the lower chain of every separate piece: per column, its lowest opaque pixel
under=[]
for i,c in enumerate(cs):
    if cv2.contourArea(c)<3000: continue
    m=np.zeros_like(a); cv2.drawContours(m,[c],-1,1,-1); xs=np.where(m.any(0))[0]; L=[]
    for x in range(xs.min(),xs.max()+1,10):
        col=np.where(m[:,x])[0]; L.append([int(x),int(col.max())])
    under.append(L)
F={'w':W,'h':H,'bands':[],'regions':{f'piece{i}':p for i,p in enumerate(parts)},'lines':{f'under{i}':L for i,L in enumerate(under)}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F)
