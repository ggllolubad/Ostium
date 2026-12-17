import json, numpy as np, cv2, trace as T
id='du_open_every_vein'; im=T.load(id)
# the three lancet blades: the bright steel regions
steel=T.iron_mask(im,tol=16,vmin=110)
n,lab,st,cen=cv2.connectedComponentsWithStats(cv2.morphologyEx(steel,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),8)
R={}
for i in range(1,n):
    if st[i,cv2.CC_STAT_AREA]>4000:
        m=(lab==i).astype(np.uint8); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
        R[f'blade{len(R)}']=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,3,True)]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':R}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
