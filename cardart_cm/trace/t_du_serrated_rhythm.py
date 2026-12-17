import json, numpy as np, cv2, trace as T
id='du_serrated_rhythm'; im=T.load(id)
# the saw's blade: the pale steel strip; its toothed edge (the lower chain of the strip: the teeth's tips) and its back
steel=T.iron_mask(im,tol=14,vmin=120)
n,lab,st,cen=cv2.connectedComponentsWithStats(cv2.morphologyEx(steel,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),8)
i=1+int(np.argmax(st[1:,cv2.CC_STAT_AREA])); ys,xs=np.where(lab==i)
tips,back=[],[]
for x in range(xs.min()+10,xs.max()-10,14):
    col=ys[(xs>=x)&(xs<x+14)]
    if len(col): tips.append([int(x+7),int(col.max())]); back.append([int(x+7),int(col.min())])
# the teeth's tips lie on one straight line: fit it through the local lowest points
tx=np.array([p[0] for p in tips],float); ty=np.array([p[1] for p in tips],float); co=np.polyfit(tx,ty,1)
for _ in range(3):
    keep=ty>=np.polyval(co,tx)-6; co=np.polyfit(tx[keep],ty[keep],1)
teeth=[[int(x),round(float(np.polyval(co,x)),1)] for x in (tx.min(),tx.max())]
bx=np.array([p[0] for p in back],float); by=np.array([p[1] for p in back],float); cb=np.polyfit(bx,by,1)
backL=[[int(x),round(float(np.polyval(cb,x)),1)] for x in (bx.min(),bx.max())]
cs,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'blade':[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,2,True)]},'lines':{'teeth':teeth,'back':backL}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F); print(teeth,backL)
# how far the teeth stand below that line (it is the teeth's ROOT: the pale strip's edge): the opaque pixels under it
a=im[...,3]>128; hs=[]
for x in range(450,1050,6):
    yr=np.polyval(co,x); col=np.where(a[int(yr):int(yr)+80,x])[0]
    if len(col): hs.append(int(col.max()))
F['toothH']=float(np.percentile(hs,90)); print('toothH',F['toothH'])
json.dump(F,open(id+'.json','w'))
