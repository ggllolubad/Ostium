# the pocket watch (or_second_hand): the dial (cream face) as a fitted ellipse, the pivot its two hands turn on, the
# case's outer circle, and the top of the chain (where it is held)
import json, numpy as np, cv2, trace as T
id='or_second_hand'; im=T.load(id); a=im[...,3]>128; H,W=a.shape
cream=lambda im:(np.min(im[...,:3],axis=2)>190)&(im[...,3]>200)
blue=lambda im:((im[...,2]-im[...,0])>25)&(im[...,2]<140)&(im[...,3]>200)
# the dial: every cream pixel below the bow; its convex hull (the hands, ticks and the hole notch it), fitted
m=cream(im).astype(np.uint8); m[:430]=0; ys,xs=np.where(m>0); hull=cv2.convexHull(np.stack([xs,ys],1).astype(np.int32))
(cx,cy),(MA,ma),ang=cv2.fitEllipse(hull); dial=T.ellipse_of([[int(p[0][0]),int(p[0][1])] for p in hull])
# the pivot: where the two blue hands meet = the blue pixel nearest the dial's centre
hb=blue(im); ys,xs=np.where(hb); i=np.argmin((xs-cx)**2+(ys-cy)**2); pivot=[int(xs[i]),int(ys[i])]
# hand tips: the blue pixels furthest from the pivot in each connected direction (for the record)
# the case: silhouette rows below the bow, widest row and its extent; a circle through the outline
cs,_=cv2.findContours((a[430:]).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); c=c[:,0,:]+[0,430]
(kx,ky),kr=cv2.minEnclosingCircle(c.astype(np.float32)); case=[[int(p[0]),int(p[1])] for p in c[::12]]
# the chain's top: the topmost opaque row
row=np.where(a[2])[0]; top=[float(row.mean()),0]
F={'w':W,'h':H,'bands':[],'regions':{'dial':dial,'case':case},'lines':{},'points':{'pivot':pivot,'dialC':[float(cx),float(cy)],'chainTop':top,'caseC':[float(kx),float(ky)]},'rad':{'dial':float((MA+ma)/4),'case':float(kr)}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F)
d=cv2.imread('or__'+id+'_dbg.jpg'); cv2.circle(d,tuple(pivot),8,(0,0,255),-1); cv2.circle(d,(int(top[0]),4),8,(0,255,255),-1); cv2.imwrite('or__'+id+'_dbg.jpg',d)
print(cx,cy,MA,ma,pivot,kx,ky,kr,top)
