import json, numpy as np, cv2, trace as T
id='du_drag_them_up'; im=T.load(id)
# the two cuffs: the big closed rings. Each ring's hole is a transparent region enclosed by opaque pixels.
a=(im[...,3]>128).astype(np.uint8)
holes=1-a; n,lab,st,cen=cv2.connectedComponentsWithStats(holes,4)
R={}
for i in range(1,n):
    x,y,w,h,ar=st[i]
    if x>0 and y>0 and x+w<a.shape[1] and y+h<a.shape[0] and ar>3000:
        m=(lab==i).astype(np.uint8); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
        (cx,cy),r=cv2.minEnclosingCircle(c); R[f'hole{len(R)}']=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,2,True)]; print('hole',round(cx),round(cy),round(r),ar)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':R}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
