import json, numpy as np, trace as T, cv2
id='el_clouded_sight'; im=T.load(id); a=im[...,3]>128
# the globe: the silhouette's rows below the cap, fitted with an ellipse; the hanging ring: the topmost opaque pixels
ys,xs=np.where(a); top=[int(np.median(xs[ys==ys.min()])), int(ys.min())]
m=a.copy(); m[:330]=False; cs,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
(cx,cy),(MA,ma),ang=cv2.fitEllipse(c)
glass=T.region_e(im,(int(cx),int(cy)),lambda im:(im[...,3]>200)&(im[...,0]+im[...,1]+im[...,2]>120),erode=6)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'globe':T.ellipse_of(c.reshape(-1,2).tolist()),'glass':glass},'lines':{'top':[top]}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F); print('top',top,'centre',round(cx),round(cy),'axes',round(MA),round(ma))
